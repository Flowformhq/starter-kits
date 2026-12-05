import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import FieldRenderer from './FieldRenderer'
import type { Field } from '../lib/flowform'

// The engine's default field types (database/seeders/FieldTypeSeeder.php).
const ENGINE_FIELD_TYPES: [string, string, string][] = [
  ['text', 'text-input', 'type="text"'],
  ['email', 'email-input', 'type="email"'],
  ['number', 'number-input', 'type="number"'],
  ['textarea', 'textarea-input', '<textarea'],
  ['select', 'select-input', '<select'],
  ['checkbox', 'checkbox-input', 'type="checkbox"'],
  ['radio', 'radio-input', 'type="radio"'],
  ['date', 'date-input', 'type="date"'],
  ['file', 'file-input', 'type="file"'],
  ['heading', 'heading-display', '<h3'],
  ['paragraph', 'paragraph-display', '<p'],
]

function field(name: string, component: string): Field {
  return {
    id: 1,
    code: `f_${name}`,
    label: `Label ${name}`,
    placeholder: null,
    description: null,
    is_required: false,
    is_repeatable: false,
    order: 1,
    field_type: { name, component },
    options: [
      { label: 'One', value: 'one', order: 1 },
      { label: 'Two', value: 'two', order: 2 },
    ],
    conditions: [],
  }
}

describe('FieldRenderer', () => {
  it.each(ENGINE_FIELD_TYPES)('renders the %s field type', (name, component, marker) => {
    const html = renderToStaticMarkup(
      <FieldRenderer field={field(name, component)} value="" onChange={() => {}} />
    )
    expect(html).toContain(marker)
    expect(html).toContain(`Label ${name}`)
  })

  it('renders nothing for a field hidden by a condition', () => {
    const html = renderToStaticMarkup(
      <FieldRenderer
        field={field('text', 'text-input')}
        value=""
        fieldState={{ field_id: 1, field_code: 'f_text', is_visible: false, is_required: false }}
        onChange={() => {}}
      />
    )
    expect(html).toBe('')
  })
})
