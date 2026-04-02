// src/utils/constants.js – shared constants for Member 1 components

export const RESOURCE_TYPES = [
  { value: '',               label: 'All Types'       },
  { value: 'LECTURE_HALL',   label: 'Lecture Hall'    },
  { value: 'LAB',            label: 'Lab'             },
  { value: 'MEETING_ROOM',   label: 'Meeting Room'    },
  { value: 'EQUIPMENT',      label: 'Equipment'       },
  { value: 'SPORTS_FACILITY',label: 'Sports Facility' },
  { value: 'LIBRARY_ROOM',   label: 'Library Room'    },
  { value: 'AUDITORIUM',     label: 'Auditorium'      },
];

export const RESOURCE_STATUSES = [
  { value: '',                 label: 'Any Status'        },
  { value: 'ACTIVE',           label: 'Active'            },
  { value: 'OUT_OF_SERVICE',   label: 'Out of Service'    },
  { value: 'UNDER_MAINTENANCE',label: 'Under Maintenance' },
];

export const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];

export const FEATURES_LIST = [
  'PROJECTOR','WHITEBOARD','AC','WIFI','COMPUTERS',
  'CAMERA','TV','PRINTER','MICROPHONE','VIDEO_CONFERENCING','WHEELCHAIR_ACCESS',
];

export const TYPE_META = {
  LECTURE_HALL:    { icon:'🏛️', label:'Lecture Hall',   color:'violet', bg:'from-violet-100 to-purple-50',   badge:'bg-violet-50 text-violet-700 border-violet-200' },
  LAB:             { icon:'🔬', label:'Lab',            color:'blue',   bg:'from-blue-100 to-sky-50',         badge:'bg-blue-50 text-blue-700 border-blue-200' },
  MEETING_ROOM:    { icon:'🤝', label:'Meeting Room',   color:'teal',   bg:'from-teal-100 to-cyan-50',        badge:'bg-teal-50 text-teal-700 border-teal-200' },
  EQUIPMENT:       { icon:'🎥', label:'Equipment',      color:'amber',  bg:'from-amber-100 to-yellow-50',     badge:'bg-amber-50 text-amber-700 border-amber-200' },
  SPORTS_FACILITY: { icon:'⚽', label:'Sports',         color:'green',  bg:'from-green-100 to-emerald-50',    badge:'bg-green-50 text-green-700 border-green-200' },
  LIBRARY_ROOM:    { icon:'📚', label:'Library',        color:'yellow', bg:'from-yellow-100 to-amber-50',     badge:'bg-yellow-50 text-yellow-700 border-yellow-200' },
  AUDITORIUM:      { icon:'🎭', label:'Auditorium',     color:'pink',   bg:'from-pink-100 to-rose-50',        badge:'bg-pink-50 text-pink-700 border-pink-200' },
};

export const STATUS_META = {
  ACTIVE:            { dot:'bg-green-500',  text:'text-green-700',  bg:'bg-green-50  border-green-200',  label:'Active'          },
  OUT_OF_SERVICE:    { dot:'bg-red-500',    text:'text-red-700',    bg:'bg-red-50    border-red-200',    label:'Out of Service'  },
  UNDER_MAINTENANCE: { dot:'bg-amber-500',  text:'text-amber-700',  bg:'bg-amber-50  border-amber-200',  label:'Maintenance'     },
  DECOMMISSIONED:    { dot:'bg-slate-400',  text:'text-slate-500',  bg:'bg-slate-50  border-slate-200',  label:'Decommissioned'  },
};
