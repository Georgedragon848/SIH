export const scenarios: { [key: string]: any } = {
  trekker: {
    icon: 'Mountain',
    iconColor: 'bg-blue-500/20 text-blue-400',
    threatLevel: 'Moderate',
    threatColor: 'text-yellow-400',
    title: 'Trekker Off-Route',
    location: 'Valley of Flowers Trail, Chamoli',
    person: {
      name: 'Aarav Sharma',
      status: 'Verified Tourist',
    },
    timeline: [
      { timestamp: '14:32:10 UTC', action: 'Geofence breached: Entered high-risk zone.' },
      { timestamp: '14:32:15 UTC', action: 'Automated alert sent to user device.' },
      { timestamp: '14:33:05 UTC', action: 'No response from user. Escalating.' },
      { timestamp: '14:33:30 UTC', action: 'Notified nearest Forest Guard unit.' },
      { timestamp: '14:34:00 UTC', action: 'Drone surveillance dispatched to last known coordinates.' },
    ],
  },
  biker: {
    icon: 'Bike',
    iconColor: 'bg-orange-500/20 text-orange-400',
    threatLevel: 'High',
    threatColor: 'text-orange-400',
    title: 'Biker Enters Restricted Zone',
    location: 'Nanda Devi Biosphere Reserve Access Road',
    person: {
      name: 'Priya Singh',
      status: 'Verified Local Resident',
    },
    timeline: [
      { timestamp: '09:15:45 UTC', action: 'Vehicle detected entering restricted wildlife corridor.' },
      { timestamp: '09:15:50 UTC', action: 'ID verified via blockchain record.' },
      { timestamp: '09:16:10 UTC', action: 'Automated warning and turnaround instruction sent.' },
      { timestamp: '09:17:00 UTC', action: 'Vehicle continues. Alerting Command Center.' },
      { timestamp: '09:17:45 UTC', action: 'Dispatching nearest patrol unit to intercept.' },
    ],
  },
  medical: {
    icon: 'Plus',
    iconColor: 'bg-red-500/20 text-red-400',
    threatLevel: 'Critical',
    threatColor: 'text-red-400',
    title: 'Medical SOS at Pilgrimage Site',
    location: 'Kedarnath Temple Complex',
    person: {
      name: 'Ramesh Gupta',
      status: 'Verified Pilgrim',
    },
    timeline: [
      { timestamp: '11:05:22 UTC', action: 'SOS beacon activated by user.' },
      { timestamp: '11:05:25 UTC', action: 'User vitals (via wearable) show elevated heart rate.' },
      { timestamp: '11:05:40 UTC', action: 'Alerted on-site medical team and SDRF unit.' },
      { timestamp: '11:06:15 UTC', action: 'Medical team dispatched. ETA: 3 minutes.' },
      { timestamp: '11:09:30 UTC', action: 'Patient located. Medical assistance being provided.' },
    ],
  },
};