const airports = {
  NZNE: { code: 'NZNE', name: 'Dairy Flat Airport', tz: 'Pacific/Auckland', label: 'Dairy Flat' },
  YSSY: { code: 'YSSY', name: 'Sydney Kingsford Smith', tz: 'Australia/Sydney', label: 'Sydney' },
  NZRO: { code: 'NZRO', name: 'Rotorua International', tz: 'Pacific/Auckland', label: 'Rotorua' },
  NZGB: { code: 'NZGB', name: 'Great Barrier Island', tz: 'Pacific/Auckland', label: 'Claris' },
  NZCI: { code: 'NZCI', name: 'Tuuta Airport', tz: 'Pacific/Chatham', label: 'Tuuta (Chatham)' },
  NZTL: { code: 'NZTL', name: 'Lake Tekapo Airport', tz: 'Pacific/Auckland', label: 'Tekapo' },
};

const templates = [
  {
    flightNumber: 'SJ301',
    aircraft: 'SyberJet SJ30i',
    capacity: 6,
    price: 1890,
    route: 'Dairy Flat ↔ Sydney',
    outbound: {
      origin: 'NZNE',
      destination: 'YSSY',
      weekday: 5,
      departure: '10:30',
      durationMinutes: 240,
    },
    inbound: {
      origin: 'YSSY',
      destination: 'NZNE',
      weekday: 0,
      departure: '15:30',
      durationMinutes: 210,
    },
  },
  {
    flightNumber: 'CS501',
    aircraft: 'Cirrus SF50',
    capacity: 4,
    price: 420,
    route: 'Dairy Flat ↔ Rotorua',
    outbound: {
      origin: 'NZNE',
      destination: 'NZRO',
      weekday: 1,
      departure: '07:15',
      durationMinutes: 40,
    },
    inbound: {
      origin: 'NZRO',
      destination: 'NZNE',
      weekday: 1,
      departure: '08:15',
      durationMinutes: 40,
    },
    extra: {
      outbound2: {
        weekday: 1,
        departure: '17:30',
        returnWeekday: 1,
        returnDeparture: '19:00',
      },
    },
  },
  {
    flightNumber: 'CS502',
    aircraft: 'Cirrus SF50',
    capacity: 4,
    price: 560,
    route: 'Dairy Flat ↔ Claris',
    pattern: [
      {
        direction: 'outbound',
        origin: 'NZNE',
        destination: 'NZGB',
        weekdays: [1, 3, 5],
        departure: '09:30',
        durationMinutes: 75,
      },
      {
        direction: 'inbound',
        origin: 'NZGB',
        destination: 'NZNE',
        weekdays: [2, 4, 6],
        departure: '10:15',
        durationMinutes: 75,
      },
    ],
  },
  {
    flightNumber: 'HJ701',
    aircraft: 'HondaJet Elite',
    capacity: 5,
    price: 1180,
    route: 'Dairy Flat ↔ Tuuta',
    pattern: [
      {
        direction: 'outbound',
        origin: 'NZNE',
        destination: 'NZCI',
        weekdays: [2, 5],
        departure: '07:00',
        durationMinutes: 135,
      },
      {
        direction: 'inbound',
        origin: 'NZCI',
        destination: 'NZNE',
        weekdays: [3, 6],
        departure: '08:30',
        durationMinutes: 135,
      },
    ],
  },
  {
    flightNumber: 'HJ702',
    aircraft: 'HondaJet Elite',
    capacity: 5,
    price: 950,
    route: 'Dairy Flat ↔ Tekapo',
    pattern: [
      {
        direction: 'outbound',
        origin: 'NZNE',
        destination: 'NZTL',
        weekdays: [1],
        departure: '08:00',
        durationMinutes: 105,
      },
      {
        direction: 'inbound',
        origin: 'NZTL',
        destination: 'NZNE',
        weekdays: [2],
        departure: '09:45',
        durationMinutes: 105,
      },
    ],
  },
];

const weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function makeLocalDate(date, time, tzOffset) {
  const [hour, minute] = time.split(':').map(Number);
  const local = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), hour - tzOffset, minute));
  return local;
}

function buildDateTime(baseDate, timeString, timezoneOffset) {
  const [hour, minute] = timeString.split(':').map(Number);
  const localDate = new Date(baseDate);
  localDate.setHours(hour);
  localDate.setMinutes(minute);
  localDate.setSeconds(0);
  localDate.setMilliseconds(0);
  const offsetMinutes = timezoneOffset * 60;
  const utc = new Date(localDate.getTime() - offsetMinutes * 60 * 1000);
  return utc;
}

function getTimezoneOffsetForAirport(code) {
  const tz = airports[code]?.tz;
  if (tz === 'Pacific/Auckland') return 12;
  if (tz === 'Australia/Sydney') return 10;
  if (tz === 'Pacific/Chatham') return 12.75;
  return 12;
}

function formatISODate(date) {
  return date.toISOString();
}

function getLocalDateString(date, tz) {
  return new Intl.DateTimeFormat('en-NZ', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function getLocalTimeString(date, tz) {
  return new Intl.DateTimeFormat('en-NZ', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function buildFlightInstance(instance) {
  const departure = buildDateTime(instance.departureDate, instance.departureTime, instance.originOffset);
  const arrival = new Date(departure.getTime() + instance.durationMinutes * 60000);
  return {
    flightNumber: instance.flightNumber,
    aircraft: instance.aircraft,
    origin: instance.origin,
    originName: airports[instance.origin].label,
    destination: instance.destination,
    destinationName: airports[instance.destination].label,
    departure: departure.toISOString(),
    arrival: arrival.toISOString(),
    departureLocalDate: getLocalDateString(departure, airports[instance.origin].tz),
    departureLocalTime: getLocalTimeString(departure, airports[instance.origin].tz),
    arrivalLocalDate: getLocalDateString(arrival, airports[instance.destination].tz),
    arrivalLocalTime: getLocalTimeString(arrival, airports[instance.destination].tz),
    originTimezone: airports[instance.origin].tz,
    destinationTimezone: airports[instance.destination].tz,
    durationMinutes: instance.durationMinutes,
    capacity: instance.capacity,
    price: instance.price,
    reservedSeats: 0,
    route: instance.route,
    departureWeekday: weekDays[new Date(departure).getUTCDay()],
  };
}

function makeInstancesForTemplate(template, startDate, weeks) {
  const instances = [];
  const scheduleEntries = [];

  if (template.pattern) {
    template.pattern.forEach((item) => {
      item.weekdays.forEach((weekday) => {
        scheduleEntries.push({
          origin: item.origin,
          destination: item.destination,
          weekday,
          departure: item.departure,
          durationMinutes: item.durationMinutes,
        });
      });
    });
  } else {
    scheduleEntries.push({
      origin: template.outbound.origin,
      destination: template.outbound.destination,
      weekday: template.outbound.weekday,
      departure: template.outbound.departure,
      durationMinutes: template.outbound.durationMinutes,
    });
    scheduleEntries.push({
      origin: template.inbound.origin,
      destination: template.inbound.destination,
      weekday: template.inbound.weekday,
      departure: template.inbound.departure,
      durationMinutes: template.inbound.durationMinutes,
    });
    if (template.extra?.outbound2) {
      scheduleEntries.push({
        origin: template.outbound.origin,
        destination: template.outbound.destination,
        weekday: template.extra.outbound2.weekday,
        departure: template.extra.outbound2.departure,
        durationMinutes: template.outbound.durationMinutes,
      });
      scheduleEntries.push({
        origin: template.inbound.origin,
        destination: template.inbound.destination,
        weekday: template.extra.outbound2.returnWeekday,
        departure: template.extra.outbound2.returnDeparture,
        durationMinutes: template.inbound.durationMinutes,
      });
    }
  }

  const firstDay = new Date(startDate);
  firstDay.setHours(0, 0, 0, 0);

  for (let dayOffset = 0; dayOffset < weeks * 7; dayOffset += 1) {
    const candidate = addDays(firstDay, dayOffset);
    const weekday = candidate.getUTCDay();
    scheduleEntries.forEach((entry) => {
      if (entry.weekday === weekday) {
        const originOffset = getTimezoneOffsetForAirport(entry.origin);
        instances.push(buildFlightInstance({
          flightNumber: `${template.flightNumber}-${entry.origin}${entry.destination}-${dayOffset}`,
          aircraft: template.aircraft,
          origin: entry.origin,
          destination: entry.destination,
          departureDate: candidate,
          departureTime: entry.departure,
          durationMinutes: entry.durationMinutes,
          originOffset,
          capacity: template.capacity,
          price: template.price,
          route: template.route,
        }));
      }
    });
  }

  return instances;
}

export function generateFlightSchedule({ startDate = new Date(), weeks = 8 } = {}) {
  return templates.flatMap((template) => makeInstancesForTemplate(template, startDate, weeks));
}

export const airportOptions = Object.values(airports).map((airport) => ({ code: airport.code, label: `${airport.label} (${airport.code})` }));

export const routeLabels = {
  NZNE: airports.NZNE.label,
  YSSY: airports.YSSY.label,
  NZRO: airports.NZRO.label,
  NZGB: airports.NZGB.label,
  NZCI: airports.NZCI.label,
  NZTL: airports.NZTL.label,
};

export function formatDateTime(dateIso, timezone) {
  const date = new Date(dateIso);
  return new Intl.DateTimeFormat('en-NZ', {
    timeZone: timezone,
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}
