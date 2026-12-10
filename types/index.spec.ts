import { shapify, keepKeys, shaper } from './'

const symbol = Symbol('symbol')
const s2 = Symbol('symbol2')

const person = {
  id: 5,
  name: 'Eduardo',
  2: 'foo',
  [symbol]: { nested: 'yes' },
}

const p1 = shapify(
  {
    value: 'id',
    text: 'name',
    4: 'name',
    [s2]: symbol,
    other: 2,
  },
  person
)

p1.text.toUpperCase()
p1.value--
p1.other.toUpperCase()
p1[4].toUpperCase()
p1[s2].nested = 'no'

const p2 = shapify(
  {
    value: ({ id }) => -id,
    text: ({ name }) => name.toUpperCase(),
    YESNO: ({ [symbol]: s }) => s.nested.toUpperCase(),
  },
  person
)

p2.text.toLowerCase()
p2.YESNO.toLowerCase()
p2.value--

const keys = keepKeys(person)
keys[2] = 2
keys.id = 'id'
keys.name = 'name'

const p3 = shapify(
  {
    ...keepKeys(person),
    value: 'id',
  },
  person
)

p3.name.toLowerCase()
p3.id--
p3.value--

const p4 = shapify(['id', 'name', 2, symbol], person)

p4[2].toUpperCase()
p4.id = 4
p4.name.toUpperCase()
p4[symbol].nested.toLowerCase()

const personShaper = shaper({ n: 'id', other: 'name', 3: 2, [s2]: symbol })

const p6 = personShaper(person)
p6[3].toUpperCase()
p6.n = 5
p6.other.toLowerCase()
p6[s2].nested.toLowerCase()

const callbackShaper = shaper({ initial: ({ name }: typeof person) => name[0] })
callbackShaper(person).initial.toLowerCase()

const mapped = [person, { ...person, id: 9 }].map(personShaper)
mapped[0].n.toFixed()
mapped[0].other.toUpperCase()

// @ts-expect-error inferred number, not any
p6.n.toUpperCase()

const separateMapper = { optional: 'name' } as const
declare const withOptional: { name?: string }
const optionalName = shaper(separateMapper)(withOptional).optional
optionalName?.toUpperCase()
// @ts-expect-error an optional property is possibly undefined
optionalName.toUpperCase()

const reuse = shaper({ renamed: 'value' })
reuse({ value: 1 }).renamed.toFixed()
reuse({ value: 'a' }).renamed.toUpperCase()

shaper<{ rename: 'id' }>({ rename: 'id' })(person).rename.toFixed()
shaper({ rename: 'id' } as const)<typeof person, 'id'>(person).rename.toFixed()
