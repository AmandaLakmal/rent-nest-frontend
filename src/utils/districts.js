/** The towns are only suggestions. Staff can type any place. */
const districts = {
  AMPARA: { label: 'Ampara', towns: ['Akkaraipattu', 'Ampara', 'Kalmunai', 'Pottuvil', 'Sainthamaruthu'] },
  ANURADHAPURA: { label: 'Anuradhapura', towns: ['Anuradhapura', 'Kekirawa', 'Medawachchiya', 'Mihintale', 'Tambuttegama'] },
  BADULLA: { label: 'Badulla', towns: ['Badulla', 'Bandarawela', 'Ella', 'Haputale', 'Mahiyanganaya', 'Welimada'] },
  BATTICALOA: { label: 'Batticaloa', towns: ['Batticaloa', 'Eravur', 'Kattankudy', 'Valaichchenai'] },
  COLOMBO: { label: 'Colombo', towns: ['Avissawella', 'Battaramulla', 'Boralesgamuwa', 'Colombo 1', 'Colombo 2', 'Colombo 3', 'Colombo 4', 'Colombo 5', 'Colombo 6', 'Colombo 7', 'Colombo 8', 'Colombo 9', 'Colombo 10', 'Colombo 11', 'Colombo 12', 'Colombo 13', 'Colombo 14', 'Colombo 15', 'Dehiwala', 'Homagama', 'Kaduwela', 'Kotte', 'Maharagama', 'Malabe', 'Moratuwa', 'Mount Lavinia', 'Nugegoda', 'Piliyandala', 'Rajagiriya'] },
  GALLE: { label: 'Galle', towns: ['Ambalangoda', 'Elpitiya', 'Galle', 'Hikkaduwa', 'Karapitiya', 'Unawatuna'] },
  GAMPAHA: { label: 'Gampaha', towns: ['Gampaha', 'Ja-Ela', 'Kadawatha', 'Katunayake', 'Kelaniya', 'Kiribathgoda', 'Minuwangoda', 'Negombo', 'Ragama', 'Wattala'] },
  HAMBANTOTA: { label: 'Hambantota', towns: ['Ambalantota', 'Hambantota', 'Tangalle', 'Tissamaharama'] },
  JAFFNA: { label: 'Jaffna', towns: ['Chavakachcheri', 'Chunnakam', 'Jaffna', 'Nallur', 'Point Pedro'] },
  KALUTARA: { label: 'Kalutara', towns: ['Aluthgama', 'Beruwala', 'Horana', 'Kalutara', 'Matugama', 'Panadura'] },
  KANDY: { label: 'Kandy', towns: ['Gampola', 'Kandy', 'Katugastota', 'Kundasale', 'Nawalapitiya', 'Peradeniya'] },
  KEGALLE: { label: 'Kegalle', towns: ['Kegalle', 'Mawanella', 'Rambukkana', 'Warakapola'] },
  KILINOCHCHI: { label: 'Kilinochchi', towns: ['Kilinochchi', 'Pallai', 'Paranthan'] },
  KURUNEGALA: { label: 'Kurunegala', towns: ['Kuliyapitiya', 'Kurunegala', 'Mawathagama', 'Narammala', 'Pannala', 'Polgahawela'] },
  MANNAR: { label: 'Mannar', towns: ['Mannar', 'Murunkan', 'Talaimannar'] },
  MATALE: { label: 'Matale', towns: ['Dambulla', 'Galewela', 'Matale', 'Sigiriya', 'Ukuwela'] },
  MATARA: { label: 'Matara', towns: ['Akuressa', 'Dikwella', 'Hakmana', 'Matara', 'Mirissa', 'Weligama'] },
  MONARAGALA: { label: 'Monaragala', towns: ['Bibile', 'Buttala', 'Kataragama', 'Monaragala', 'Wellawaya'] },
  MULLAITIVU: { label: 'Mullaitivu', towns: ['Mullaitivu', 'Oddusuddan', 'Puthukkudiyiruppu'] },
  NUWARA_ELIYA: { label: 'Nuwara Eliya', towns: ['Ginigathhena', 'Hatton', 'Nuwara Eliya', 'Talawakele'] },
  POLONNARUWA: { label: 'Polonnaruwa', towns: ['Hingurakgoda', 'Kaduruwela', 'Medirigiriya', 'Polonnaruwa'] },
  PUTTALAM: { label: 'Puttalam', towns: ['Chilaw', 'Marawila', 'Puttalam', 'Wennappuwa'] },
  RATNAPURA: { label: 'Ratnapura', towns: ['Balangoda', 'Eheliyagoda', 'Embilipitiya', 'Kuruwita', 'Ratnapura'] },
  TRINCOMALEE: { label: 'Trincomalee', towns: ['Kantale', 'Kinniya', 'Mutur', 'Nilaveli', 'Trincomalee'] },
  VAVUNIYA: { label: 'Vavuniya', towns: ['Cheddikulam', 'Nedunkeni', 'Vavuniya'] },
}

export const DISTRICT_OPTIONS = Object.entries(districts).map(([value, d]) => ({ value, label: d.label }))
export const townsIn = (district) => districts[district]?.towns ?? []

/** "Peradeniya, Kandy", but only "Kandy" or "Colombo 5" when the area already names the district. */
export function placeName({ area, district }) {
  const label = districts[district]?.label
  return !label || area.toLowerCase().startsWith(label.toLowerCase()) ? area : `${area}, ${label}`
}
