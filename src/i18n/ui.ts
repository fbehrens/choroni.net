export const languages = { en: 'English', es: 'Español', de: 'Deutsch' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'en';

export const contact = {
  whatsapp: '584124539074',
  whatsappDisplay: '+58 412 453 9074',
  manager: '+584128976443',
  managerDisplay: '+58 412 897 6443',
  reception: '+584124539095',
  receptionDisplay: '+58 412 453 9095',
  instagram: ['hostalnovacolonial', 'casanovachoroni'],
};

export const pages = ['', 'hostal-nova-colonial', 'casa-nova', 'prices', 'book', 'location', 'contact'] as const;
export type Page = (typeof pages)[number];

/** Build a localized URL. English lives at the root. */
export function href(lang: Lang, page: Page | string = ''): string {
  const prefix = lang === defaultLang ? '' : `/${lang}`;
  return `${prefix}/${page}`.replace(/\/+$/, '') || '/';
}

type Room = { id: string; title: string; text: string; img: string };

type Dict = {
  nav: Record<Exclude<Page, ''>, string> & { home: string };
  meta: { title: string; description: string };
  common: {
    book: string; bookWhatsApp: string; from: string; perNight: string; viewRooms: string; viewPrices: string;
    gallery: string; rooms: string; quote: string; quoteBy: string; menu: string; pricesNote: string;
  };
  home: {
    kicker: string; title: string; lead: string; facts: string[];
    diffTitle: string; hnc: string; cn: string; bothTitle: string; both: string[];
  };
  hnc: { title: string; lead: string; sections: { h: string; p: string }[]; roomsTitle: string; rooms: Room[] };
  cn: { title: string; lead: string; sections: { h: string; p: string }[]; roomsTitle: string; rooms: Room[] };
  prices: {
    title: string; lead: string; room: string; guests: string; extras: string;
    hostal: string; casanova: string; all: string; amenitiesHostal: string; amenitiesCn: string; currency: string;
  };
  location: {
    title: string; lead: string; directionsTitle: string; directions: string[]; casaNovaNote: string;
    surroundingsTitle: string; surroundings: string;
  };
  contactPage: {
    title: string; lead: string; whatsapp: string; manager: string; reception: string; instagram: string;
  };
  booking: {
    title: string; lead: string; checkIn: string; checkOut: string; search: string; nights: string;
    room: string; guests: string; free: string; total: string; deposit: string; select: string; none: string;
    closed: string; rooms: string; name: string; email: string; phone: string; optional: string; request: string;
    sending: string; error: string; notAvailable: string; done: string; code: string; payWithin: string;
    rest: string; methods: string; emailSent: string; terms: string;
  };
};

const en: Dict = {
  nav: {
    home: 'Home', 'hostal-nova-colonial': 'Hostal Nova Colonial', 'casa-nova': 'Casa Nova',
    prices: 'Prices', book: 'Book online', location: 'Getting here', contact: 'Contact',
  },
  meta: {
    title: 'Hostal Nova Colonial & Casa Nova – Guesthouses in Puerto Colombia, Choroní',
    description: 'Two cosy guesthouses with pools in the heart of Puerto Colombia, Choroní, Venezuela – 300 m from the Malecón and a 10-minute walk to Playa Grande.',
  },
  common: {
    book: 'Book', bookWhatsApp: 'Book via WhatsApp', from: 'from', perNight: 'per night',
    viewRooms: 'View rooms', viewPrices: 'All prices', gallery: 'Gallery', rooms: 'Rooms', menu: 'Menu',
    quote: 'Hosting is not just offering a room; it is creating a space where every detail is designed to make you feel truly at home.',
    quoteBy: 'Claudia Beckmann',
    pricesNote: 'Prices in US$ per night, regular season. High-season rates are on the prices page.',
  },
  home: {
    kicker: 'Puerto Colombia · Choroní · Venezuela',
    title: 'Hostal Nova Colonial & Casa Nova',
    lead: 'Two cosy guesthouses offering safety and comfort in the heart of Puerto Colombia. Choose between the historic charm of Hostal Nova Colonial and the warmth of Casa Nova.',
    facts: ['2 guesthouses', '300 m to the Malecón', '10 min walk to Playa Grande'],
    diffTitle: 'What is the difference?',
    hnc: 'On the main street, 100 m below the Guardia Nacional and 30 m above the church. Home to the reception and a pool set in a beautiful garden with several areas to relax and socialise – all the comforts of a 4-star hotel.',
    cn: 'Just 100 m from the Hostal on a quiet side street – ideal for guests who prefer more privacy. Its own pool, secure parking and a fully equipped shared kitchen.',
    bothTitle: 'Both guesthouses offer',
    both: ['Their own swimming pool', 'Parking', 'Drinking water', 'Continuous water supply from our own well', 'Generator keeps everything running (except air conditioning)', 'Starlink Wi-Fi'],
  },
  hnc: {
    title: 'Hostal Nova Colonial',
    lead: 'An oasis of tranquillity in the heart of Puerto Colombia. From the outside nobody would guess the peaceful refuge behind its doors.',
    sections: [
      { h: 'Facilities & garden', p: 'Most rooms, the apartments and “La Casita” are set in the lush garden, with a refreshing pool at its centre.' },
      { h: 'Kitchen & common areas', p: 'Guests without their own kitchen can use the shared kitchen for a small extra charge. The grill area is open to all guests, and there are several lounge areas to relax.' },
    ],
    roomsTitle: 'Rooms & apartments',
    rooms: [
      { id: 'hnc-double-fan', img: 'room-hnc-double-fan', title: 'Double room with fan', text: '3 rooms with fan and private bathroom with shower. Two have a king bed (two 1 m mattresses), one has two single beds.' },
      { id: 'hnc-double-ac', img: 'room-hnc-double-ac', title: 'Double room with air conditioning', text: '6 rooms for 2 people with private shower, A/C and a fan that also runs on the generator. Most have a king bed; one has a 1.40 m double bed.' },
      { id: 'hnc-triple', img: 'room-hnc-triple', title: 'Triple room with air conditioning', text: '2 rooms in the garden with private shower, A/C and fan. Each has a king bed plus a single bed.' },
      { id: 'hnc-quad', img: 'room-hnc-quad', title: 'Quadruple room with air conditioning', text: 'Private shower, A/C and fan, a king bed and a bunk bed.' },
      { id: 'hnc-apt3', img: 'room-hnc-apt3', title: 'Apartment for 3', text: 'Private shower, A/C, fan and a separate kitchen with fridge and dining table. Triple bunk: double bed below, single above.' },
      { id: 'hnc-apt4', img: 'room-hnc-apt4', title: 'Apartment for 4', text: 'Open-plan studio with private shower, A/C, fan and kitchenette; a king bed and a bunk bed.' },
      { id: 'hnc-apt5', img: 'room-hnc-apt5', title: 'Apartment for 5', text: 'Private shower, separate bedroom with A/C and fan, large private kitchen. King bed, bunk bed and an extra single bed.' },
      { id: 'hnc-apt6', img: 'room-hnc-apt6', title: 'Apartment for 6', text: 'Open-plan studio with private shower, A/C, fan, kitchenette and lounge. Triple bunk, standard bunk and a sofa bench.' },
      { id: 'hnc-casita', img: 'room-hnc-casita', title: 'La Casita for 11', text: 'A house of its own with kitchen, terrace, central lounge with TV and sofa bed, and 3 bedrooms (for 4, 2 and 3 people). Central A/C plus a fan in every bedroom; 3 bathrooms.' },
    ],
  },
  cn: {
    title: 'Casa Nova',
    lead: 'A quiet, private house 100 m from the Hostal – 7 rooms on two floors around the pool, each with its own hammock by the door.',
    sections: [
      { h: 'Common areas', p: 'A TV lounge, a grill area and a large, fully equipped shared kitchen. Every room has its own food box; a large fridge is shared.' },
      { h: 'Secure parking', p: 'Casa Nova has its own secure parking – perfect if you arrive by car.' },
    ],
    roomsTitle: 'Rooms',
    rooms: [
      { id: 'cn-double-ac', img: 'room-cn-double', title: 'Double room with air conditioning', text: '2 rooms (one downstairs, one upstairs) with private shower, A/C, fan and hammock.' },
      { id: 'cn-triple-ac', img: 'room-cn-triple', title: 'Triple room with air conditioning', text: '2 rooms upstairs with private shower, A/C, fan and hammock.' },
      { id: 'cn-quad-ac', img: 'room-cn-quad', title: 'Quadruple room with air conditioning', text: 'Bunk beds with extra mattresses stored underneath, private shower, A/C, fan, an extra bathroom just outside and a hammock.' },
      { id: 'cn-quad-fan', img: 'room-cn-five', title: 'Room for 4–5 people', text: 'Two bunk beds with extra mattresses, private bathroom plus an extra bathroom and shower outside. A 6th person is possible for a small surcharge.' },
      { id: '', img: 'room-cn-kitchen', title: 'Shared kitchen & TV lounge', text: 'Fully equipped kitchen, a food box for every room, a shared large fridge and a lounge to get together – at no extra cost.' },
    ],
  },
  prices: {
    title: 'Prices', lead: 'All prices in US$ per night unless stated otherwise.',
    room: 'Room', guests: 'Guests', extras: 'Extras', hostal: 'Hostal Nova Colonial', casanova: 'Casa Nova', all: 'Both guesthouses',
    amenitiesHostal: 'Pool, restaurant, kitchen, TV lounge, generator, parking, Starlink Wi-Fi, garden, drinking water.',
    amenitiesCn: 'Pool, kitchen, TV lounge, generator, parking, Starlink Wi-Fi, garden, drinking water.',
    currency: 'US$',
  },
  location: {
    title: 'Getting here',
    lead: 'Hostal Nova Colonial is in the heart of Puerto Colombia, only 300 m from the Malecón and a 10-minute walk from Playa Grande and Playa Tinikijima.',
    directionsTitle: 'Directions',
    directions: [
      'From Maracay to Choroní it takes about 1 h 40 min by car, through the cloud forest of Henri Pittier National Park.',
      'Pass the bus terminal; the Hostal is on the main street, 100 m below the Guardia Nacional on the right-hand side, 30 m above the church.',
    ],
    casaNovaNote: 'Casa Nova guests: please come to Hostal Nova Colonial first – we will take you the last 100 m.',
    surroundingsTitle: 'Choroní & surroundings',
    surroundings: 'Colonial streets, the lively Malecón, Caribbean beaches like Playa Grande and the rainforest of Henri Pittier National Park – all within walking distance or a short boat ride.',
  },
  contactPage: {
    title: 'Contact', lead: 'We prefer WhatsApp, but you are welcome to call us as well.',
    whatsapp: 'WhatsApp', manager: 'Manager', reception: 'Reception', instagram: 'Follow us',
  },
  booking: {
    title: 'Book online', lead: 'Choose your dates to see which rooms are available. You pay a {pct}% deposit in advance; the rest is paid in cash on arrival.',
    checkIn: 'Check-in', checkOut: 'Check-out', search: 'Show available rooms', nights: 'nights',
    room: 'Room', guests: 'Guests', free: 'Available', total: 'Total', deposit: 'Deposit', select: 'Select', none: 'Sorry, no rooms are available for these dates.',
    closed: 'Online booking is not possible for these dates (Christmas / New Year). Please contact us via WhatsApp.',
    rooms: 'Number of rooms', name: 'Full name', email: 'Email', phone: 'Phone / WhatsApp', optional: 'optional', request: 'Request booking',
    sending: 'Sending…', error: 'Something went wrong. Please try again or contact us via WhatsApp.',
    notAvailable: 'This room has just been booked. Please choose another one.',
    done: 'Thank you! Your booking request has been received.', code: 'Your booking code',
    payWithin: 'Please pay the deposit of US$ {deposit} within {hours} hours with one of the methods below and put the code {code} in the payment reference. The booking is confirmed once we have received your payment.',
    rest: 'Remaining amount, paid in cash on arrival', methods: 'Payment methods',
    emailSent: 'We have sent these details to {email}.', terms: 'Prices in US$ for the whole stay.',
  },
};

const es: Dict = {
  nav: {
    home: 'Inicio', 'hostal-nova-colonial': 'Hostal Nova Colonial', 'casa-nova': 'Casa Nova',
    prices: 'Precios', book: 'Reservar', location: 'Cómo llegar', contact: 'Contacto',
  },
  meta: {
    title: 'Hostal Nova Colonial y Casa Nova – Posadas en Puerto Colombia, Choroní',
    description: 'Dos acogedoras posadas con piscina en el corazón de Puerto Colombia, Choroní – a 300 m del Malecón y a 10 minutos a pie de Playa Grande.',
  },
  common: {
    book: 'Reservar', bookWhatsApp: 'Reservar por WhatsApp', from: 'desde', perNight: 'por noche',
    viewRooms: 'Ver habitaciones', viewPrices: 'Todos los precios', gallery: 'Galería', rooms: 'Habitaciones', menu: 'Menú',
    quote: 'Hospedar no es solo ofrecer una habitación; es crear un espacio donde cada detalle está pensado para que te sientas verdaderamente en casa.',
    quoteBy: 'Claudia Beckmann',
    pricesNote: 'Precios en US$ por noche, temporada regular. Los precios de temporada alta están en la lista de precios.',
  },
  home: {
    kicker: 'Puerto Colombia · Choroní · Venezuela',
    title: 'Hostal Nova Colonial y Casa Nova',
    lead: 'Dos acogedoras posadas que ofrecen seguridad y comodidad en el corazón de Puerto Colombia. Elija entre el encanto histórico del Hostal Nova Colonial o la calidez de Casa Nova.',
    facts: ['2 posadas', '300 m del Malecón', '10 min a pie de Playa Grande'],
    diffTitle: '¿Cuál es la diferencia?',
    hnc: 'En la calle principal, 100 metros debajo de la Guardia Nacional y 30 metros arriba de la iglesia. Aquí está la recepción y una piscina en un hermoso jardín con varias áreas para relajarse y compartir – todas las comodidades de un hotel 4 estrellas.',
    cn: 'A solo 100 m del Hostal en una calle lateral tranquila – ideal para quienes buscan más privacidad. Piscina propia, estacionamiento seguro y una cocina común totalmente equipada.',
    bothTitle: 'Ambas posadas ofrecen',
    both: ['Piscina propia', 'Estacionamiento', 'Agua potable', 'Suministro continuo de agua de nuestro pozo propio', 'Planta eléctrica para todo (excepto el aire acondicionado)', 'Wifi Starlink'],
  },
  hnc: {
    title: 'Hostal Nova Colonial',
    lead: 'Un oasis de tranquilidad en el corazón de Puerto Colombia. Desde afuera nadie imaginaría el refugio que se esconde detrás de sus puertas.',
    sections: [
      { h: 'Instalaciones y jardín', p: 'La mayoría de las habitaciones, los apartamentos y “La Casita” están en el frondoso jardín, con una refrescante piscina en el centro.' },
      { h: 'Cocina y áreas comunes', p: 'Los huéspedes sin cocina propia pueden usar la cocina compartida por un pequeño costo adicional. La zona de parrillera está abierta para todos y hay varias salas de estar.' },
    ],
    roomsTitle: 'Habitaciones y apartamentos',
    rooms: [
      { id: 'hnc-double-fan', img: 'room-hnc-double-fan', title: 'Habitación doble con ventilador', text: '3 habitaciones con ventilador y baño privado con ducha. Dos con cama King (dos colchones de 1 m), una con dos camas individuales.' },
      { id: 'hnc-double-ac', img: 'room-hnc-double-ac', title: 'Habitación doble con aire acondicionado', text: '6 habitaciones para 2 personas con ducha privada, aire y ventilador que funciona con la planta eléctrica. La mayoría con cama King; una con cama matrimonial de 1,40 m.' },
      { id: 'hnc-triple', img: 'room-hnc-triple', title: 'Habitación triple con aire acondicionado', text: '2 habitaciones en el jardín con ducha privada, aire y ventilador. Cada una con cama King y una cama individual.' },
      { id: 'hnc-quad', img: 'room-hnc-quad', title: 'Habitación cuádruple con aire', text: 'Ducha privada, aire y ventilador, cama King y una litera.' },
      { id: 'hnc-apt3', img: 'room-hnc-apt3', title: 'Apartamento para 3 personas', text: 'Ducha privada, aire, ventilador y cocina separada con nevera y mesa. Trilitera: cama matrimonial abajo, individual arriba.' },
      { id: 'hnc-apt4', img: 'room-hnc-apt4', title: 'Apartamento para 4 personas', text: 'Estudio abierto con ducha privada, aire, ventilador y cocineta; cama King y litera.' },
      { id: 'hnc-apt5', img: 'room-hnc-apt5', title: 'Apartamento para 5 personas', text: 'Ducha privada, dormitorio separado con aire y ventilador, cocina privada grande. Cama King, litera y una cama individual extra.' },
      { id: 'hnc-apt6', img: 'room-hnc-apt6', title: 'Apartamento para 6 personas', text: 'Estudio abierto con ducha privada, aire, ventilador, cocineta y sala. Trilitera, litera y un banco-sofá.' },
      { id: 'hnc-casita', img: 'room-hnc-casita', title: 'La Casita para 11 personas', text: 'Una casa propia con cocina, terraza, sala central con TV y sofá cama, y 3 dormitorios (para 4, 2 y 3 personas). Aire central y ventilador en cada dormitorio; 3 baños.' },
    ],
  },
  cn: {
    title: 'Casa Nova',
    lead: 'Una casa tranquila y privada a 100 m del Hostal – 7 habitaciones en dos pisos alrededor de la piscina, cada una con su propia hamaca junto a la puerta.',
    sections: [
      { h: 'Áreas comunes', p: 'Sala con TV, zona de parrillera y una cocina común grande y totalmente equipada. Cada habitación tiene su caja personal para alimentos; la nevera grande es compartida.' },
      { h: 'Estacionamiento seguro', p: 'Casa Nova tiene su propio estacionamiento seguro – ideal si llegas en carro.' },
    ],
    roomsTitle: 'Habitaciones',
    rooms: [
      { id: 'cn-double-ac', img: 'room-cn-double', title: 'Habitación matrimonial con aire acondicionado', text: '2 habitaciones (una abajo, una arriba) con ducha privada, aire, ventilador y hamaca.' },
      { id: 'cn-triple-ac', img: 'room-cn-triple', title: 'Habitación triple con aire acondicionado', text: '2 habitaciones arriba con ducha privada, aire, ventilador y hamaca.' },
      { id: 'cn-quad-ac', img: 'room-cn-quad', title: 'Habitación cuádruple con aire acondicionado', text: 'Literas con colchones extra guardados debajo, ducha privada, aire, ventilador, un baño extra afuera y hamaca.' },
      { id: 'cn-quad-fan', img: 'room-cn-five', title: 'Habitación para 4–5 personas', text: 'Dos literas con colchones extra, baño privado y un baño con ducha afuera. Una 6.ª persona es posible con un pequeño recargo.' },
      { id: '', img: 'room-cn-kitchen', title: 'Cocina compartida y sala con TV', text: 'Cocina totalmente equipada, caja de alimentos por habitación, nevera grande compartida y sala para compartir – sin costo adicional.' },
    ],
  },
  prices: {
    title: 'Precios', lead: 'Todos los precios en US$ por noche, salvo indicación contraria.',
    room: 'Habitación', guests: 'Personas', extras: 'Extras', hostal: 'Hostal Nova Colonial', casanova: 'Casa Nova', all: 'Ambas posadas',
    amenitiesHostal: 'Piscina, restaurante, cocina, TV en la sala, planta eléctrica, estacionamiento, wifi Starlink, jardín, agua potable.',
    amenitiesCn: 'Piscina, cocina, TV en la sala, planta eléctrica, estacionamiento, wifi Starlink, jardín, agua potable.',
    currency: 'US$',
  },
  location: {
    title: 'Cómo llegar',
    lead: 'El Hostal Nova Colonial está en el corazón de Puerto Colombia, a solo 300 metros del Malecón y a 10 minutos a pie de Playa Grande y Playa Tinikijima.',
    directionsTitle: 'Indicaciones',
    directions: [
      'De Maracay a Choroní son aproximadamente 1 h 40 min en carro, atravesando el bosque nublado del Parque Nacional Henri Pittier.',
      'Pasando el terminal de autobuses, el Hostal está en la calle principal, 100 m debajo de la Guardia Nacional a mano derecha, 30 m arriba de la iglesia.',
    ],
    casaNovaNote: 'Huéspedes de Casa Nova: por favor lleguen primero al Hostal Nova Colonial – nosotros los acompañamos los últimos 100 m.',
    surroundingsTitle: 'Choroní y sus alrededores',
    surroundings: 'Calles coloniales, el animado Malecón, playas caribeñas como Playa Grande y la selva del Parque Nacional Henri Pittier – todo a poca distancia a pie o en lancha.',
  },
  contactPage: {
    title: 'Contacto', lead: 'Preferimos la comunicación por WhatsApp, aunque también puede llamarnos.',
    whatsapp: 'WhatsApp', manager: 'Encargada', reception: 'Recepción', instagram: 'Síguenos',
  },
  booking: {
    title: 'Reservar', lead: 'Elija sus fechas para ver las habitaciones disponibles. Se paga un abono del {pct}% por adelantado; el resto en efectivo a la llegada.',
    checkIn: 'Llegada', checkOut: 'Salida', search: 'Ver habitaciones disponibles', nights: 'noches',
    room: 'Habitación', guests: 'Personas', free: 'Disponibles', total: 'Total', deposit: 'Abono', select: 'Elegir', none: 'Lo sentimos, no hay habitaciones disponibles para estas fechas.',
    closed: 'No es posible reservar en línea para estas fechas (Navidad / Año Nuevo). Por favor contáctenos por WhatsApp.',
    rooms: 'Número de habitaciones', name: 'Nombre completo', email: 'Correo electrónico', phone: 'Teléfono / WhatsApp', optional: 'opcional', request: 'Solicitar reserva',
    sending: 'Enviando…', error: 'Algo salió mal. Inténtelo de nuevo o contáctenos por WhatsApp.',
    notAvailable: 'Esta habitación acaba de ser reservada. Por favor elija otra.',
    done: '¡Gracias! Hemos recibido su solicitud de reserva.', code: 'Su código de reserva',
    payWithin: 'Por favor pague el abono de US$ {deposit} dentro de {hours} horas con uno de los métodos indicados e indique el código {code} como referencia del pago. La reserva queda confirmada al recibir su pago.',
    rest: 'Resto, a pagar en efectivo a la llegada', methods: 'Métodos de pago',
    emailSent: 'Le hemos enviado estos datos a {email}.', terms: 'Precios en US$ por toda la estadía.',
  },
};

const de: Dict = {
  nav: {
    home: 'Start', 'hostal-nova-colonial': 'Hostal Nova Colonial', 'casa-nova': 'Casa Nova',
    prices: 'Preise', book: 'Online buchen', location: 'Anreise', contact: 'Kontakt',
  },
  meta: {
    title: 'Hostal Nova Colonial & Casa Nova – Pensionen in Puerto Colombia, Choroní',
    description: 'Zwei gemütliche Pensionen mit Pool im Herzen von Puerto Colombia, Choroní, Venezuela – 300 m zum Malecón und 10 Minuten zu Fuß zur Playa Grande.',
  },
  common: {
    book: 'Buchen', bookWhatsApp: 'Per WhatsApp buchen', from: 'ab', perNight: 'pro Nacht',
    viewRooms: 'Zimmer ansehen', viewPrices: 'Alle Preise', gallery: 'Galerie', rooms: 'Zimmer', menu: 'Menü',
    quote: 'Gastgeber sein heißt nicht nur, ein Zimmer anzubieten; es heißt, einen Ort zu schaffen, an dem jedes Detail dafür gedacht ist, dass du dich wirklich zu Hause fühlst.',
    quoteBy: 'Claudia Beckmann',
    pricesNote: 'Preise in US$ pro Nacht, Normalsaison. Hochsaisonpreise stehen auf der Preisseite.',
  },
  home: {
    kicker: 'Puerto Colombia · Choroní · Venezuela',
    title: 'Hostal Nova Colonial & Casa Nova',
    lead: 'Zwei gemütliche Pensionen mit Sicherheit und Komfort im Herzen von Puerto Colombia. Wählen Sie zwischen dem historischen Charme des Hostal Nova Colonial und der Wärme der Casa Nova.',
    facts: ['2 Pensionen', '300 m zum Malecón', '10 Min. zu Fuß zur Playa Grande'],
    diffTitle: 'Was ist der Unterschied?',
    hnc: 'An der Hauptstraße, 100 m unterhalb der Guardia Nacional und 30 m oberhalb der Kirche. Hier sind die Rezeption und ein Pool in einem schönen Garten mit mehreren Bereichen zum Entspannen und Beisammensein – aller Komfort eines 4-Sterne-Hotels.',
    cn: 'Nur 100 m vom Hostal entfernt in einer ruhigen Seitenstraße – ideal für Gäste, die mehr Privatsphäre wünschen. Eigener Pool, sicherer Parkplatz und eine voll ausgestattete Gemeinschaftsküche.',
    bothTitle: 'Beide Pensionen bieten',
    both: ['Eigenen Pool', 'Parkplatz', 'Trinkwasser', 'Durchgehende Wasserversorgung aus eigenem Brunnen', 'Stromgenerator für alles (außer Klimaanlage)', 'Starlink-WLAN'],
  },
  hnc: {
    title: 'Hostal Nova Colonial',
    lead: 'Eine Oase der Ruhe im Herzen von Puerto Colombia. Von außen ahnt niemand, welcher stille Rückzugsort sich hinter den Türen verbirgt.',
    sections: [
      { h: 'Anlage & Garten', p: 'Die meisten Zimmer, die Apartments und „La Casita“ liegen im üppigen Garten, in dessen Mitte ein erfrischender Pool liegt.' },
      { h: 'Küche & Gemeinschaftsbereiche', p: 'Gäste ohne eigene Küche können gegen einen kleinen Aufpreis die Gemeinschaftsküche nutzen. Der Grillbereich steht allen Gästen offen, dazu gibt es mehrere Lounge-Bereiche.' },
    ],
    roomsTitle: 'Zimmer & Apartments',
    rooms: [
      { id: 'hnc-double-fan', img: 'room-hnc-double-fan', title: 'Doppelzimmer mit Ventilator', text: '3 Zimmer mit Ventilator und eigenem Bad mit Dusche. Zwei mit King-Bett (zwei 1-m-Matratzen), eines mit zwei Einzelbetten.' },
      { id: 'hnc-double-ac', img: 'room-hnc-double-ac', title: 'Doppelzimmer mit Klimaanlage', text: '6 Zimmer für 2 Personen mit eigener Dusche, Klimaanlage und Ventilator, der auch über den Generator läuft. Meist King-Bett; eines mit 1,40-m-Doppelbett.' },
      { id: 'hnc-triple', img: 'room-hnc-triple', title: 'Dreibettzimmer mit Klimaanlage', text: '2 Zimmer im Garten mit eigener Dusche, Klimaanlage und Ventilator. Jeweils King-Bett plus Einzelbett.' },
      { id: 'hnc-quad', img: 'room-hnc-quad', title: 'Vierbettzimmer mit Klimaanlage', text: 'Eigene Dusche, Klimaanlage und Ventilator, King-Bett und Etagenbett.' },
      { id: 'hnc-apt3', img: 'room-hnc-apt3', title: 'Apartment für 3 Personen', text: 'Eigene Dusche, Klimaanlage, Ventilator und separate Küche mit Kühlschrank und Esstisch. Dreifach-Etagenbett: unten Doppelbett, oben Einzelbett.' },
      { id: 'hnc-apt4', img: 'room-hnc-apt4', title: 'Apartment für 4 Personen', text: 'Offenes Studio mit eigener Dusche, Klimaanlage, Ventilator und Kochnische; King-Bett und Etagenbett.' },
      { id: 'hnc-apt5', img: 'room-hnc-apt5', title: 'Apartment für 5 Personen', text: 'Eigene Dusche, separates Schlafzimmer mit Klimaanlage und Ventilator, große eigene Küche. King-Bett, Etagenbett und ein zusätzliches Einzelbett.' },
      { id: 'hnc-apt6', img: 'room-hnc-apt6', title: 'Apartment für 6 Personen', text: 'Offenes Studio mit eigener Dusche, Klimaanlage, Ventilator, Kochnische und Wohnbereich. Dreifach-Etagenbett, Etagenbett und Sofabank.' },
      { id: 'hnc-casita', img: 'room-hnc-casita', title: 'La Casita für 11 Personen', text: 'Ein eigenes Haus mit Küche, Terrasse, zentralem Wohnraum mit TV und Schlafsofa sowie 3 Schlafzimmern (für 4, 2 und 3 Personen). Zentrale Klimaanlage plus Ventilator in jedem Schlafzimmer; 3 Bäder.' },
    ],
  },
  cn: {
    title: 'Casa Nova',
    lead: 'Ein ruhiges, privates Haus 100 m vom Hostal – 7 Zimmer auf zwei Etagen rund um den Pool, jedes mit eigener Hängematte vor der Tür.',
    sections: [
      { h: 'Gemeinschaftsbereiche', p: 'Ein Wohnzimmer mit TV, ein Grillbereich und eine große, voll ausgestattete Gemeinschaftsküche. Jedes Zimmer hat eine eigene Vorratsbox; ein großer Kühlschrank wird geteilt.' },
      { h: 'Sicherer Parkplatz', p: 'Die Casa Nova hat einen eigenen, sicheren Parkplatz – ideal, wenn Sie mit dem Auto anreisen.' },
    ],
    roomsTitle: 'Zimmer',
    rooms: [
      { id: 'cn-double-ac', img: 'room-cn-double', title: 'Doppelzimmer mit Klimaanlage', text: '2 Zimmer (eines unten, eines oben) mit eigener Dusche, Klimaanlage, Ventilator und Hängematte.' },
      { id: 'cn-triple-ac', img: 'room-cn-triple', title: 'Dreibettzimmer mit Klimaanlage', text: '2 Zimmer im Obergeschoss mit eigener Dusche, Klimaanlage, Ventilator und Hängematte.' },
      { id: 'cn-quad-ac', img: 'room-cn-quad', title: 'Vierbettzimmer mit Klimaanlage', text: 'Etagenbetten mit Zusatzmatratzen darunter, eigene Dusche, Klimaanlage, Ventilator, ein zusätzliches Bad direkt vor der Tür und Hängematte.' },
      { id: 'cn-quad-fan', img: 'room-cn-five', title: 'Zimmer für 4–5 Personen', text: 'Zwei Etagenbetten mit Zusatzmatratzen, eigenes Bad sowie ein weiteres Bad mit Dusche draußen. Eine 6. Person ist gegen kleinen Aufpreis möglich.' },
      { id: '', img: 'room-cn-kitchen', title: 'Gemeinschaftsküche & TV-Raum', text: 'Voll ausgestattete Küche, Vorratsbox für jedes Zimmer, großer gemeinsamer Kühlschrank und ein Wohnraum zum Beisammensein – ohne Aufpreis.' },
    ],
  },
  prices: {
    title: 'Preise', lead: 'Alle Preise in US$ pro Nacht, sofern nicht anders angegeben.',
    room: 'Zimmer', guests: 'Personen', extras: 'Extras', hostal: 'Hostal Nova Colonial', casanova: 'Casa Nova', all: 'Beide Pensionen',
    amenitiesHostal: 'Pool, Restaurant, Küche, TV-Raum, Generator, Parkplatz, Starlink-WLAN, Garten, Trinkwasser.',
    amenitiesCn: 'Pool, Küche, TV-Raum, Generator, Parkplatz, Starlink-WLAN, Garten, Trinkwasser.',
    currency: 'US$',
  },
  location: {
    title: 'Anreise',
    lead: 'Das Hostal Nova Colonial liegt im Herzen von Puerto Colombia, nur 300 m vom Malecón und 10 Gehminuten von der Playa Grande und der Playa Tinikijima.',
    directionsTitle: 'Wegbeschreibung',
    directions: [
      'Von Maracay nach Choroní sind es mit dem Auto etwa 1 Std. 40 Min. durch den Nebelwald des Nationalparks Henri Pittier.',
      'Am Busterminal vorbei liegt das Hostal an der Hauptstraße, 100 m unterhalb der Guardia Nacional auf der rechten Seite, 30 m oberhalb der Kirche.',
    ],
    casaNovaNote: 'Gäste der Casa Nova: Bitte kommen Sie zuerst zum Hostal Nova Colonial – wir begleiten Sie die letzten 100 m.',
    surroundingsTitle: 'Choroní & Umgebung',
    surroundings: 'Koloniale Gassen, der lebhafte Malecón, karibische Strände wie die Playa Grande und der Regenwald des Nationalparks Henri Pittier – alles zu Fuß oder mit einer kurzen Bootsfahrt erreichbar.',
  },
  contactPage: {
    title: 'Kontakt', lead: 'Am liebsten per WhatsApp – Sie können uns aber auch gerne anrufen.',
    whatsapp: 'WhatsApp', manager: 'Leitung', reception: 'Rezeption', instagram: 'Folgen Sie uns',
  },
  booking: {
    title: 'Online buchen', lead: 'Wählen Sie Ihre Reisedaten, um freie Zimmer zu sehen. Sie zahlen {pct} % im Voraus an, den Rest bar bei Ankunft.',
    checkIn: 'Anreise', checkOut: 'Abreise', search: 'Freie Zimmer anzeigen', nights: 'Nächte',
    room: 'Zimmer', guests: 'Personen', free: 'Frei', total: 'Gesamt', deposit: 'Anzahlung', select: 'Wählen', none: 'Leider sind für diese Daten keine Zimmer frei.',
    closed: 'Für diese Daten (Weihnachten / Silvester) ist keine Online-Buchung möglich. Bitte kontaktieren Sie uns per WhatsApp.',
    rooms: 'Anzahl Zimmer', name: 'Vor- und Nachname', email: 'E-Mail', phone: 'Telefon / WhatsApp', optional: 'optional', request: 'Buchung anfragen',
    sending: 'Wird gesendet…', error: 'Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut oder schreiben Sie uns per WhatsApp.',
    notAvailable: 'Dieses Zimmer wurde gerade gebucht. Bitte wählen Sie ein anderes.',
    done: 'Vielen Dank! Ihre Buchungsanfrage ist eingegangen.', code: 'Ihr Buchungscode',
    payWithin: 'Bitte zahlen Sie die Anzahlung von US$ {deposit} innerhalb von {hours} Stunden über eine der folgenden Zahlungsarten und geben Sie den Code {code} als Verwendungszweck an. Die Buchung ist bestätigt, sobald Ihre Zahlung eingegangen ist.',
    rest: 'Restbetrag, bar bei Ankunft', methods: 'Zahlungsarten',
    emailSent: 'Wir haben Ihnen diese Angaben an {email} geschickt.', terms: 'Preise in US$ für den gesamten Aufenthalt.',
  },
};

export const ui: Record<Lang, Dict> = { en, es, de };

/** getStaticPaths helper: English at root (lang undefined), others under /es, /de. */
export const langPaths = () =>
  (Object.keys(languages) as Lang[]).map((l) => ({ params: { lang: l === defaultLang ? undefined : l }, props: { lang: l } }));
