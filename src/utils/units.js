import annexe from '../assets/illustrations/annexe.svg'
import apartment from '../assets/illustrations/apartment.svg'
import house from '../assets/illustrations/house.svg'
import room from '../assets/illustrations/room.svg'
import shop from '../assets/illustrations/shop.svg'

const types = {
  HOUSE: { label: 'House', plural: 'Houses', image: house },
  ANNEXE: { label: 'Annexe', plural: 'Annexes', image: annexe },
  APARTMENT: { label: 'Apartment', plural: 'Apartments', image: apartment },
  ROOM: { label: 'Boarding room', plural: 'Rooms', image: room },
  SHOP: { label: 'Shop', plural: 'Shops', image: shop },
}

export const TYPE_OPTIONS = Object.entries(types).map(([value, t]) => ({ value, label: t.label }))
export const TYPE_FILTERS = Object.entries(types).map(([value, t]) => ({ value, label: t.plural }))
export const typeLabel = (type) => types[type].label
/** Shown when a unit has no photo yet. */
export const typeImage = (type) => types[type].image

const features = {
  FURNISHED: 'Furnished',
  PARKING: 'Parking',
  AIR_CONDITIONING: 'Air conditioning',
  HOT_WATER: 'Hot water',
  PETS_ALLOWED: 'Pets allowed',
}
export const FEATURE_OPTIONS = Object.entries(features).map(([value, label]) => ({ value, label }))

const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

/** Short facts such as ["1 bed", "shared bath", "450 sq ft"]. */
export function unitFacts({ type, bedrooms, bathrooms, floorArea }) {
  const facts = []
  if (bedrooms > 0) facts.push(count(bedrooms, 'bed'))
  if (bathrooms > 0) facts.push(count(bathrooms, type === 'SHOP' ? 'washroom' : 'bath'))
  else if (type === 'ROOM') facts.push('shared bath')
  if (floorArea) facts.push(`${floorArea.toLocaleString('en-LK')} sq ft`)
  return facts
}
