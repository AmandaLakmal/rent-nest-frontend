export const UTILITIES = [{ value: 'ELECTRICITY', label: 'Electricity' }, { value: 'WATER', label: 'Water' }]
export const SPLITS = [
  { value: 'OCCUPANTS', label: 'By number of people' },
  { value: 'EQUAL', label: 'Equal parts' },
  { value: 'PERCENTAGE', label: 'By percentage' },
]
export const utilityLabel = (value) => UTILITIES.find((u) => u.value === value).label
export const splitText = (value) => ({ OCCUPANTS: 'Split by number of people', EQUAL: 'Split equally', PERCENTAGE: 'Split by percentage' })[value]
