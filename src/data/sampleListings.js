// Sample data from the design. Replaced by GET /api/public/listings on Day 2.
import annexe from '../assets/illustrations/annexe.svg'
import annexeParking from '../assets/illustrations/annexe-parking.svg'
import apartment from '../assets/illustrations/apartment.svg'
import house from '../assets/illustrations/house.svg'
import room from '../assets/illustrations/room.svg'
import shop from '../assets/illustrations/shop.svg'

export const sampleListings = [
  { id: 1, type: 'HOUSE', title: 'Family house with garden', area: 'Battaramulla', monthlyRent: 140000, details: ['3 beds', '2 baths'], image: house },
  { id: 2, type: 'ANNEXE', title: 'Annexe with its own entrance', area: 'Nugegoda', monthlyRent: 45000, details: ['1 bed', '1 bath'], image: annexe },
  { id: 3, type: 'APARTMENT', title: 'Flat 1C, close to the beach', area: 'Dehiwala', monthlyRent: 88000, details: ['2 beds', '1 bath'], image: apartment },
  { id: 4, type: 'ROOM', title: 'Furnished boarding room', area: 'Maharagama', monthlyRent: 18000, details: ['1 bed', 'shared bath'], image: room },
  { id: 5, type: 'SHOP', title: 'Street-facing shop', area: 'Kotte', monthlyRent: 110000, details: ['450 sq ft', '1 washroom'], image: shop },
  { id: 6, type: 'ANNEXE', title: 'Quiet annexe with parking', area: 'Malabe', monthlyRent: 38000, details: ['1 bed', '1 bath'], image: annexeParking },
]

export function filterListings(listings, { type, area, maxRent }) {
  return listings.filter(
    (l) =>
      (!type || l.type === type) &&
      (!area || l.area === area) &&
      (!maxRent || l.monthlyRent <= Number(maxRent)),
  )
}
