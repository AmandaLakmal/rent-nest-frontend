export const UNIT_TYPES = [
  { value: 'HOUSE', label: 'Houses' },
  { value: 'ANNEXE', label: 'Annexes' },
  { value: 'APARTMENT', label: 'Apartments' },
  { value: 'ROOM', label: 'Rooms' },
  { value: 'SHOP', label: 'Shops' },
]

export const AREAS = ['Battaramulla', 'Dehiwala', 'Kotte', 'Maharagama', 'Malabe', 'Nugegoda'].map(
  (name) => ({ value: name, label: name }),
)

export const MAX_RENTS = [
  { value: '25000', label: 'Up to Rs. 25,000' },
  { value: '50000', label: 'Up to Rs. 50,000' },
  { value: '100000', label: 'Up to Rs. 100,000' },
]
