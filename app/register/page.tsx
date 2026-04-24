// app/register/page.tsx
// The public registration page — students fill this form
'use client'  // This tells Next.js this page uses interactive features
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function RegisterPage() {
  // fields = the list of form fields loaded from the database
  const [fields, setFields] = useState<any[]>([])
  // formData = what the user has typed into the form
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // When the page loads, fetch the form fields from Supabase
  useEffect(() => {
    async function loadFields() {
      const { data, error } = await supabase
        .from('registration_fields')
        .select('*')
        .eq('active', true)       // Only active fields
        .order('display_order')    // In the correct order

      if (data) setFields(data)
      setLoading(false)
    }
    loadFields()
  }, [])

  // Called whenever a user types in a field
  function handleChange(fieldLabel: string, value: string) {
    setFormData(prev => ({ ...prev, [fieldLabel]: value }))
  }

  // Called when the user clicks "Proceed to Payment"
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()  // Prevent page refresh
    setSubmitting(true)
    setError('')

    // Save the form data to the database
    const { error: dbError } = await supabase
      .from('profiles')
      .upsert([{
        full_name: formData['Full Name'] || '',
        phone: formData['Parent Phone Number'] || '',
        batch: formData['Preferred Batch Time'] || '',
        parent_name: formData['Parent / Guardian Name'] || '',
      }])

    if (dbError) {
      setError('Something went wrong. Please try again.')
      setSubmitting(false)
      return
    }

    // Redirect to the payment page
    window.location.href = '/payment'
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Loading registration form...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-sm border p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-green-800">Register at the Academy</h1>
          <p className="text-gray-500 mt-2">Fill in the details below to apply</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {fields.map(field => (
            <div key={field.id}>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>

              {field.field_type === 'select' ? (
                <select
                  required={field.required}
                  onChange={e => handleChange(field.label, e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">— Select an option —</option>
                  {field.options?.map((opt: string) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.field_type}
                  required={field.required}
                  onChange={e => handleChange(field.label, e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-green-700 hover:bg-green-800 text-white py-4 rounded-xl font-semibold text-base transition-colors"
          >
            {submitting ? 'Saving...' : 'Continue to Payment →'}
          </button>
        </form>
      </div>
    </div>
  )
}