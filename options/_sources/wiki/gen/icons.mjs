// Icons on a 20 x 20 grid, drawn for this site. Filled shapes unless the path carries its own stroke.
const S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"';
const s = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
export const ICONS = {
  menu: `<path ${S} d="M3 5h14M3 10h14M3 15h14"/>`,
  search: `<circle ${S} cx="8.500" cy="8.500" r="5.500"/><path ${S} d="M13 13l4 4"/>`,
  close: `<path ${S} d="M4.500 4.500l11 11M15.500 4.500l-11 11"/>`,
  list: `<path ${S} d="M8 5h9M8 10h9M8 15h9"/><path fill="currentColor" d="M2.500 4h2.400v2.200H2.500zM2.500 8.900h2.400v2.200H2.500zM2.500 13.800h2.400V16H2.500z"/>`,
  glasses: `<path ${s} d="M2.500 6.500L5 4.500M17.500 6.500L15 4.500M8.600 11.300q1.400-1.200 2.800 0"/><circle ${s} cx="5.300" cy="11.800" r="3.300"/><circle ${s} cx="14.700" cy="11.800" r="3.300"/>`,
  lock: `<path fill="currentColor" d="M5 8.500V6.200a5 5 0 0 1 10 0v2.300h1.500V18h-13V8.500zm2.200 0h5.600V6.300a2.800 2.800 0 0 0-5.600 0z"/>`,
  lang: `<path ${s} d="M2.500 4.500h9M7 2.500v2M9.800 4.500C9 8.500 6.300 11 3 12.200M4.300 7.200c1 2.200 3 3.900 5.200 4.700"/><path ${s} d="M10.200 17.500l3.500-8.700 3.500 8.700M11.500 14.700h4.400"/>`,
  pencil: `<path fill="currentColor" d="M13.600 2.300l4.100 4.100-1.900 1.900-4.100-4.100zM10.600 5.300l4.100 4.100-8 8-5 1 1-5z"/>`,
  clock: `<path ${s} d="M3.400 7.200A7.300 7.300 0 1 1 2.700 11"/><path fill="currentColor" d="M1.600 3.600l.6 5 4.800-1.500z"/><path ${s} d="M10 6v4.300l3 1.900"/>`,
  talk: `<path ${s} d="M2.500 3.500h11v7.500H7l-3 2.600V11H2.500z"/><path ${s} d="M9 14.200h4.200l2.800 2.400v-2.400h1.500V7"/>`,
  chevron: `<path ${S} d="M4.500 7.500l5.500 5.500 5.500-5.500"/>`,
  ext: `<path ${s} d="M8.500 4H4v12h12v-4.500M11.500 3.500h5v5M16 4l-7 7"/>`,
  info: `<path fill="currentColor" d="M10 1.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM8.900 5h2.300v2.300H8.900zm0 3.700h2.300v6.200H8.900z"/>`,
  warn: `<path fill="#ee7f2d" d="M10 1.700a8.300 8.300 0 1 0 0 16.600 8.300 8.300 0 0 0 0-16.600z"/><path fill="#fff" d="M8.800 4.700h2.500l-.4 6.600H9.200zM8.800 12.700h2.400V15H8.800z"/>`,
  question: `<path fill="#ee7f2d" d="M3 1.700h9.500L17 6.200v12.100H3z"/><path fill="#fff" d="M7 7.300C7 5.500 8.400 4.500 10.100 4.500c1.800 0 3.100 1 3.100 2.600 0 1.300-.8 1.900-1.500 2.500-.7.500-.9.800-.9 1.600H9c0-1.500.4-2.100 1.200-2.700.6-.5 1-.8 1-1.400 0-.5-.4-.9-1.100-.9-.8 0-1.200.4-1.300 1.100zM8.900 12.700H11v2.100H8.900z"/>`,
  people: `<circle fill="#ee7f2d" cx="6.700" cy="6.500" r="3.200"/><path fill="#ee7f2d" d="M1 17c0-4 2.500-6.300 5.700-6.300 1.600 0 3 .5 4 1.600-1.200 1.300-1.900 2.900-1.900 4.700z"/><circle fill="#54595d" cx="14" cy="8" r="2.800"/><path fill="#54595d" d="M9.900 17c0-3.300 1.700-5.300 4.200-5.300S18.600 13.700 18.600 17z"/>`,
  delete: `<path fill="#d73333" d="M3.500 5h13v2h-13zM7.500 2.500h5V5h-5zM4.700 7.800h10.600l-.8 10H5.500z"/><path stroke="#fff" stroke-width="1.300" d="M8.200 9.500l.3 6.500M11.800 9.500l-.3 6.500"/>`,
  relist: `<path ${s} d="M16.500 8A7 7 0 0 0 4 6.500M3.500 12A7 7 0 0 0 16 13.500"/><path fill="currentColor" d="M2.500 3l.9 5 4.600-2zM17.500 17l-.9-5-4.600 2z"/>`,
  style: `<path fill="#f0c33c" d="M2 12.500l5.700-2.700 2.900 4.300-1.200 4.400z"/><path fill="#8a6a2b" d="M8.300 9.100l7.600-7 1.900 1.900-6.700 7.900z"/>`,
  plus: `<path fill="#3366cc" d="M10 1.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17z"/><path fill="#fff" d="M9 5.500h2V9h3.500v2H11v3.500H9V11H5.500V9H9z"/>`,
  pizza: `<path fill="#d98b3a" d="M1.500 5.200C6.500 1.200 13.500 1.200 18.500 5.200l-1.200 2.200C13 4.300 7 4.300 2.700 7.400z"/><path fill="#f6cf62" d="M3.300 8.200C7.300 5.500 12.700 5.500 16.700 8.200L10 18.700z"/><circle fill="#b9301f" cx="8" cy="9" r="1.600"/><circle fill="#b9301f" cx="12.300" cy="9.600" r="1.500"/><circle fill="#b9301f" cx="10" cy="13.500" r="1.400"/>`,
  stub: `<path fill="#f8f9fa" stroke="#72777d" stroke-width="1.200" d="M4 2.500h8.500L16 6v11.500H4z"/><path fill="none" stroke="#72777d" stroke-width="1.200" d="M12.500 2.500V6H16M6.500 9h7M6.500 11.500h3"/>`,
  fork: `<path ${s} d="M2.500 10H8l5-5.500h4M8 10l5 5.500h4M14.800 2.200L17.300 4.500l-2.500 2.300M14.800 13.200l2.500 2.300-2.500 2.300"/>`,
  no: `<path fill="none" stroke="#d73333" stroke-width="2.600" stroke-linecap="round" d="M5 5l10 10M15 5L5 15"/>`,
  mail: `<path ${s} d="M2.500 4.500h15v11h-15zM3 5l7 6 7-6"/>`,
  tools: `<path fill="currentColor" d="M8.600 1.800h2.800l.4 2.300 1.300.5 1.900-1.300 2 2-1.300 1.900.5 1.300 2.300.4v2.800l-2.300.4-.5 1.300 1.300 1.900-2 2-1.900-1.300-1.300.5-.4 2.300H8.600l-.4-2.300-1.300-.5L5 17.600l-2-2 1.300-1.900-.5-1.300-2.300-.4V9.200l2.300-.4.5-1.300L3 5.600l2-2 1.900 1.300 1.300-.5zM10 7.300a2.900 2.900 0 1 0 0 5.800 2.900 2.900 0 0 0 0-5.800z"/>`,
};
export const symbols = () => Object.entries(ICONS).map(([k, v]) => `  <symbol id="i-${k}" viewBox="0 0 20 20">${v.replace(/(\d)\.(\d)00/g, '$1.$2')}</symbol>`).join('\n');
