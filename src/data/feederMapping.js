// Minimal mapping from subdivision/section/feeder -> substation
// Expand this list with your full dataset; keys should match entries in `locations.js`.
export const FEEDER_MAPPING = [
  {
    subdivision: 'Guntur Town1',
    section: 'D1-Guntur',
    feeder: '11KV Joy Alukas (Local 24th)',
    substation: 'Guntur 33/11 KV Pichikalagunta SS'
  },
  {
    subdivision: 'Guntur Town1',
    section: 'D1-Guntur',
    feeder: '11KV Arundalpeta Park (Local 23rd)',
    substation: 'Guntur 33/11 KV Pichikalagunta SS'
  },
  {
    subdivision: 'Guntur Town1',
    section: 'D10-Guntur',
    feeder: '11KV Vishnupriya Feeder',
    substation: 'Vishnupriya Complex SS'
  }
];

export function getSubstation(subdivision, section, feeder) {
  if (!subdivision || !section || !feeder) return '';
  const f = FEEDER_MAPPING.find((m) =>
    m.subdivision === subdivision && m.section === section && m.feeder === feeder
  );
  return f ? f.substation : '';
}
