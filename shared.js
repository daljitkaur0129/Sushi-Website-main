// Facts used by both the website and the server
export const TABLES = [
  { id: 1, name: 'Table 1', seats: 2, kind: 'By the window', x: -4.6, z: -2.6 },
  { id: 2, name: 'Table 2', seats: 2, kind: 'By the window', x: -4.6, z: 0.4 },
  { id: 3, name: 'Table 3', seats: 2, kind: 'By the window', x: -4.6, z: 3.4 },
  { id: 4, name: 'Table 4', seats: 4, kind: 'Middle of the room', x: -0.9, z: -0.6 },
  { id: 5, name: 'Table 5', seats: 4, kind: 'Middle of the room', x: -0.9, z: 3 },
  { id: 6, name: 'Table 6', seats: 4, kind: 'Near the chef', x: 2.9, z: -0.6 },
  { id: 7, name: 'Tatami', seats: 6, kind: 'Low table, shoes off', x: 3.7, z: 3.2 },
]
export const TIMES = ['12:30', '14:00', '18:00', '19:30', '21:00']
export const TIERS = { cream: { price: 4, c: '#ffefde' }, rose: { price: 6, c: '#a84d58' }, black: { price: 9, c: '#2a2224' } }
export const DISHES = [
  { id: 'salmon', name: 'Salmon nigiri', tier: 'rose', text: 'Fatty salmon over warm rice.' },
  { id: 'tuna', name: 'Tuna nigiri', tier: 'black', text: 'Lean red tuna, brushed with soy.' },
  { id: 'ebi', name: 'Ebi nigiri', tier: 'rose', text: 'Sweet cooked prawn, tail on.' },
  { id: 'tamago', name: 'Tamago', tier: 'cream', text: 'Sweet omelette tied with nori.' },
  { id: 'maki', name: 'Salmon maki', tier: 'cream', text: 'Three small rolls, crisp nori.' },
  { id: 'ikura', name: 'Ikura', tier: 'black', text: 'Salmon roe that pops.' },
  { id: 'dango', name: 'Dango', tier: 'cream', text: 'Three rice dumplings on a stick.' },
  { id: 'ramen', name: 'Small ramen', tier: 'black', text: 'Soy broth, egg and thin noodles.' },
  { id: 'tea', name: 'Green tea', tier: 'cream', text: 'Hot sencha. Mind your fingers.' },
]
export const price = (id) => TIERS[DISHES.find((d) => d.id === id).tier].price
export const DAYS_AHEAD = 60
