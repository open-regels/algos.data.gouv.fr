import { SCHEMA_PROPERTIES } from '@datagouv/algos-core'
import { describe, expect, it } from 'vitest'
import { optionalGatheredProperties, requiredGatheredProperties } from './gather.ts'

describe('requiredGatheredProperties', () => {
  it('has one row per required property of the contract schema, in its order', () => {
    expect(requiredGatheredProperties.map(property => property.property)).toEqual(
      SCHEMA_PROPERTIES.filter(schemaProperty => schemaProperty.required).map(schemaProperty => schemaProperty.property),
    )
  })

  it('shows the description of each property as declared by the schema', () => {
    const descriptions = Object.fromEntries(requiredGatheredProperties.map(property => [property.property, property.description]))
    expect(descriptions['dct:identifier']).toContain('Identifiant unique de la règle')
  })

  it('labels the format of each property in French', () => {
    const formats = Object.fromEntries(requiredGatheredProperties.map(property => [property.property, property.format]))
    expect(formats['dct:source']).toBe('adresse web (URL)')
    expect(formats['dct:title']).toBe('objet')
    expect(formats['dct:subject']).toBe('liste')
    expect(formats['cprmv:isBasedOn']).toBe('liste')
  })

  it('lists the allowed values of each enum property in French, other formats have none', () => {
    const byProperty = (name: string) => requiredGatheredProperties.find(property => property.property === name)
    expect(byProperty('cv:thematicArea')?.format).toBe('choix parmi')
    expect(byProperty('cv:thematicArea')?.formatValues).toEqual([
      'Solidarité',
      'Fiscalité',
      'Emploi',
      'Retraite',
      'Logement',
      'Culture',
      'Santé',
      'Citoyenneté',
      'Environnement',
    ])
    expect(byProperty('cprmv:method')?.formatValues).toEqual([
      'Publicodes',
      'OpenFisca',
      'Catala',
      'STTR',
      'Autre moteur',
    ])
    expect(byProperty('source_openness')?.formatValues).toEqual(['Code ouvert', 'Code partiellement ouvert', 'Code fermé'])
    expect(byProperty('dct:source')?.formatValues).toBeUndefined()
  })
})

describe('optionalGatheredProperties', () => {
  it('has one row per optional property of the contract schema, in its order', () => {
    expect(optionalGatheredProperties.map(property => property.property)).toEqual(
      SCHEMA_PROPERTIES.filter(schemaProperty => !schemaProperty.required).map(schemaProperty => schemaProperty.property),
    )
  })

  it('keeps every property of the schema in exactly one of the two tables', () => {
    const partitioned = [
      ...requiredGatheredProperties,
      ...optionalGatheredProperties,
    ].map(property => property.property).sort()
    expect(partitioned).toEqual(SCHEMA_PROPERTIES.map(schemaProperty => schemaProperty.property).sort())
  })

  it('labels the format of each property in French', () => {
    const formats = Object.fromEntries(optionalGatheredProperties.map(property => [property.property, property.format]))
    expect(formats.input_schema).toBe('objet')
    expect(formats.sample_input).toBe('objet')
  })
})
