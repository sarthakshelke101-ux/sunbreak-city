// Each weapon has its own inventory, timing, sound and profile in the selection wheel.
export const arsenal=[
 {name:'Pistol',model:'Scout P12',clip:12,reserve:Infinity,delay:.235,reload:.92,damage:39,reach:66,spread:.008,tip:'Reliable sidearm with unlimited reserve ammo.'},
 {name:'SMG',model:'Wasp 9',clip:32,reserve:192,delay:.082,reload:1.18,damage:23,reach:52,spread:.031,tip:'Fast automatic fire for street fights.'},
 {name:'Shotgun',model:'Hammer 8',clip:8,reserve:48,delay:.62,reload:1.52,damage:22,reach:31,spread:.105,pellets:9,tip:'A wide burst with heavy close-range damage.'},
 {name:'Assault rifle',model:'Falcon AR',clip:30,reserve:150,delay:.125,reload:1.45,damage:36,reach:92,spread:.014,tip:'Controlled automatic fire at medium range.'},
 {name:'Sniper rifle',model:'Orion 5',clip:5,reserve:30,delay:.88,reload:1.86,damage:168,reach:145,spread:0,tip:'Hold right click to scope in for long shots.'},
 {name:'Launcher',model:'Comet',clip:1,reserve:6,delay:.82,reload:1.67,damage:205,reach:98,spread:0,tip:'Explosive rounds. Watch the blast radius.'}
];
const shapes=[
 'M23 8H87L90 10V18H84L83 20H51L48 28H37L34 38H20L26 20H21L18 15H22ZM40 21L38 26H46L47 21Z M26 6H32V9H26Z M81 6H85V9H81Z',
 'M8 14H23L29 9H41L42 7H57L59 10H75V13H86V15H96V20H82V22H68V24H63L65 38H54L52 24H47L43 29H36L33 37H23L27 23H20V19H9V24H4V11H8ZM37 23L36 27H42L44 23Z M63 7H69V10H63Z',
 'M2 20L20 17L31 14H45L47 12H93V15H99V18H72V22H53L52 24H44L42 22H37L35 27H28L25 23L5 32H2ZM27 21L29 25H34L35 21Z M89 9H91V12H89Z',
 'M2 16L20 14L24 11H44L46 9H55L59 12H76V15H86V11H88L90 15H99V19H78V21H57L54 23Q56 31 62 34L53 38Q47 32 45 23H40L39 27H31L28 35H21L25 22L18 20L3 27ZM32 22V25H38L39 22Z M31 8H39V12H31Z',
 'M1 18L18 16L28 14H60V16H91V14H99V19H70V21H62L72 33H69L59 22L56 23L47 34H44L51 21H44V26H36V21H29L25 32H19L22 22H17L3 28H1Z M23 6H29L32 8H44L50 5H54V13H50L45 11H39V16H34V11H29V13H23Z',
 'M1 11L12 14H27V12H34V14H68L74 12L78 7L91 11L100 18L91 25L78 29L74 24L68 22H59V24H56V32H50V23H41V27H34L31 35H25L27 22H11L1 25Z M37 5H40V15H37Z M50 7H53V16H50Z'
];
export function weaponSVG(i){
 return '<svg viewBox="0 0 101 43" aria-hidden="true" class="gun"><path fill-rule="evenodd" fill="currentColor" stroke="none" d="'+shapes[i]+'"/></svg>'
}
export const icons=shapes.map(s=>typeof Path2D==='undefined'?null:new Path2D(s));
export const ammoText=a=>a===Infinity?'∞':String(a)
