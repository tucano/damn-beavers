const GIVEN_NAMES = [
    'Ada', 'Albie', 'Alder', 'Alfie', 'Amber', 'Ansel', 'Arlo', 'Aster', 'Audra', 'August',
    'Basil', 'Bea', 'Benny', 'Birdie', 'Blossom', 'Bram', 'Briar', 'Bruno', 'Bryony', 'Burt',
    'Cal', 'Calla', 'Clover', 'Cora', 'Cosmo', 'Cricket', 'Daisy', 'Daphne', 'Dash', 'Dewey',
    'Dot', 'Dudley', 'Edda', 'Edwin', 'Effie', 'Ellis', 'Elmo', 'Elsie', 'Ember', 'Enid',
    'Faye', 'Felix', 'Fig', 'Finch', 'Flora', 'Flossie', 'Flynn', 'Fritz', 'Gertie', 'Gil',
    'Ginger', 'Goldie', 'Grover', 'Gus', 'Hank', 'Hattie', 'Heath', 'Hob', 'Hopper', 'Hugo',
    'Iris', 'Ivy', 'Jasper', 'Jem', 'Jory', 'Juniper', 'Kit', 'Lark', 'Lena', 'Linus',
    'Loam', 'Lottie', 'Lou', 'Mabel', 'Milo', 'Mint', 'Moxie', 'Nico', 'Nora', 'Ollie',
    'Opal', 'Orla', 'Oscar', 'Otis', 'Pip', 'Poppy', 'Quince', 'Rosie', 'Rowan', 'Rufus',
    'Rue', 'Scout', 'Sorrel', 'Sylvie', 'Tansy', 'Tess', 'Toby', 'Wren', 'Zadie', 'Zeke',
];

const SURNAMES = [
    'Alderbank', 'Amberbark', 'Applewood', 'Aspengate', 'Barkbridge', 'Barkwhistle', 'Bayrush', 'Beechbend', 'Berrybrook', 'Birchbeam',
    'Bittersap', 'Blackwillow', 'Bluepool', 'Bogbutton', 'Boughwright', 'Brackentail', 'Bramblewick', 'Brightcreek', 'Brookmoss', 'Brushfoot',
    'Burrpatch', 'Buttonmoss', 'Cattail', 'Cedarweir', 'Cherrystump', 'Chestnut', 'Chipwhisker', 'Claybank', 'Cleftlog', 'Cloudfern',
    'Cobblebend', 'Copperreed', 'Cottonwood', 'Cragpool', 'Creekbrush', 'Damwright', 'Dapplewood', 'Deepford', 'Dewbranch', 'Driftwood',
    'Duskreed', 'Eastmarsh', 'Elderbloom', 'Elmroot', 'Evenbrook', 'Fallowfen', 'Fernbank', 'Firneedle', 'Flintbark', 'Fogpond',
    'Foxglove', 'Frostwillow', 'Glassbrook', 'Glintsap', 'Goldrush', 'Gravelbar', 'Greenbough', 'Gristmill', 'Hazelhook', 'Hemlock',
    'Honeyreed', 'Hushwater', 'Ironwood', 'Knotwood', 'Lakebloom', 'Larchbank', 'Leafpool', 'Lilypad', 'Logroll', 'Longwhisker',
    'Mapleford', 'Meadowrush', 'Millpond', 'Mistybank', 'Moonripple', 'Mosscoat', 'Mudlark', 'Nettleford', 'Nightbark', 'Oakshingle',
    'Pebbleford', 'Pinepitch', 'Plumgrove', 'Pondskipper', 'Rainbarrel', 'Reedwhistle', 'Rillstone', 'Riverbend', 'Rootwade', 'Rosehip',
    'Rushmere', 'Sawgrass', 'Siltstep', 'Silverpool', 'Sprucepeg', 'Stillwater', 'Stoneweir', 'Sweetgum', 'Twiggather', 'Willowwake',
];

export const BEAVER_NAMES = [
    'Bucky', 'Chippy', 'Gnawer', 'Timber', 'Barky', 'Woody', 'Paddle', 'Tailer', 'Damian', 'Justin Beaver',
    'Beaverly', 'Splinter', 'Loggy', 'Cruncher', 'Chisel', 'Nibbles', 'Slappy', 'Flatty', 'Wetpaw', 'River',
    'Dam-it', 'Chuck', 'Oakley', 'Willow', 'Birch', 'Cedar', 'Pine', 'Ash', 'Maple', 'Forest',
    'Twiggy', 'Sticks', 'Branch', 'Leaf', 'Root', 'Bramble', 'Thistle', 'Mossy', 'Fern', 'Sage',
    'Acorn', 'Nutty', 'Chestnut', 'Hazel', 'Walnut', 'Peanut', 'Cashew', 'Pistachio', 'Almond', 'Pecan',
    'Bubbles', 'Splash', 'Ripple', 'Wave', 'Current', 'Tide', 'Brook', 'Creek', 'Stream', 'Pond',
    'Delta', 'Marsh', 'Swamp', 'Bog', 'Fen', 'Reedy', 'Lily', 'Lotus', 'Cattail', 'Sedgy',
    'Gnasher', 'Sharptooth', 'Biggnaw', 'Strongjaw', 'Woodcutter', 'Lumber', 'Jack', 'Axel', 'Sawyer', 'Miller',
    'Builder', 'Mason', 'Carpenter', 'Engineer', 'Architect', 'Drafty', 'Blueprint', 'Beams', 'Joist', 'Truss',
    'Happy', 'Lucky', 'Sunny', 'Cloudy', 'Rainy', 'Stormy', 'Windy', 'Breezy', 'Gale', 'Misty',
    ...GIVEN_NAMES.flatMap(givenName => SURNAMES.map(surname => `${givenName} ${surname}`)),
];
