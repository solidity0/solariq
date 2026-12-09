// SolarIQ Academy course content. Lessons are authored HTML; quizzes give the answer index and why.
// Worked examples use the sizing method in sizing-engine.js, so they match the calculator.
window.SIQ_ACADEMY = (function () {
  const SYSTEM_DIAGRAM = `
<figure class="ac-diagram">
  <svg viewBox="0 0 520 250" role="img" aria-label="Solar panels feed the hybrid inverter, which connects to the batteries, the home's loads and the grid or generator">
    <defs><marker id="ac-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 8 4 0 8z" fill="#f97316"/></marker></defs>
    <g fill="none" stroke="#f97316" stroke-width="2" marker-end="url(#ac-arrow)">
      <path d="M130 60H200"/><path d="M260 165V112" marker-start="url(#ac-arrow)"/><path d="M320 60H390"/><path d="M130 165 200 95"/>
    </g>
    <g class="ac-box" stroke-width="1.5">
      <rect x="20" y="30" width="110" height="60" rx="8"/><rect x="20" y="135" width="110" height="60" rx="8"/>
      <rect x="200" y="30" width="120" height="80" rx="8"/><rect x="200" y="165" width="120" height="60" rx="8"/>
      <rect x="390" y="30" width="110" height="60" rx="8"/>
    </g>
    <g class="ac-label" text-anchor="middle" font-size="13" font-weight="700">
      <text x="75" y="58">Solar panels</text><text x="75" y="163">Grid or</text><text x="75" y="180">generator</text>
      <text x="260" y="62">Hybrid inverter</text><text x="260" y="198">Battery bank</text><text x="445" y="65">Home loads</text>
    </g>
    <g class="ac-note" text-anchor="middle" font-size="11">
      <text x="75" y="76">DC</text><text x="260" y="82">MPPT + charger</text><text x="260" y="214">DC</text><text x="445" y="81">AC</text>
    </g>
  </svg>
  <figcaption>A hybrid system: the inverter manages solar, batteries, grid or generator and the loads.</figcaption>
</figure>`;

  const SERIES_DIAGRAM = `
<figure class="ac-diagram">
  <svg viewBox="0 0 520 170" role="img" aria-label="Two 12 volt 200 amp-hour batteries in series make 24 volts 200 amp-hours; in parallel they make 12 volts 400 amp-hours">
    <g class="ac-box" stroke-width="1.5">
      <rect x="25" y="55" width="80" height="48" rx="6"/><rect x="145" y="55" width="80" height="48" rx="6"/>
      <rect x="310" y="22" width="80" height="48" rx="6"/><rect x="310" y="90" width="80" height="48" rx="6"/>
    </g>
    <g fill="none" stroke="#f97316" stroke-width="2">
      <path d="M105 79H145"/><path d="M390 46H440V114H390"/>
    </g>
    <g fill="none" stroke="#4f8ef7" stroke-width="2"><path d="M310 46H270V114H310"/></g>
    <g class="ac-label" text-anchor="middle" font-size="12" font-weight="700">
      <text x="65" y="84">12V 200Ah</text><text x="185" y="84">12V 200Ah</text><text x="350" y="51">12V 200Ah</text><text x="350" y="119">12V 200Ah</text>
      <text x="125" y="30">Series</text><text x="355" y="14">Parallel</text>
    </g>
    <g class="ac-note" text-anchor="middle" font-size="12">
      <text x="125" y="130">24V · 200Ah = 4.8 kWh</text><text x="355" y="160">12V · 400Ah = 4.8 kWh</text>
    </g>
  </svg>
  <figcaption>Series adds voltage. Parallel adds amp-hours. The stored energy is the same.</figcaption>
</figure>`;

  // Sample home used across the audit and sizing lessons
  const SAMPLE_HOME = {
    label: 'Open this home in New Design',
    appliances: { fridge: [1, 10], fan: [4, 8], light: [10, 6], tv: [2, 6] },
    design: { batteryId: 'itb100s', panelId: 'jk555', inverterId: 'gw6', invUnits: 0 },
  };

  const courses = [
    {
      id: 'fundamentals', icon: '⚡', title: 'Electricity & Solar Fundamentals', level: 'Beginner',
      desc: 'The electrical basics behind every solar system, from volts and watts to peak sun hours.',
      lessons: [
        {
          id: 'f1', title: 'Volts, amps, watts and energy', mins: 6,
          body: `
<p>Four quantities appear in every design. Keep them separate and most solar calculations become simple.</p>
<ul>
  <li><strong>Voltage (V)</strong> is electrical pressure.</li>
  <li><strong>Current (A)</strong> is the rate of charge flowing.</li>
  <li><strong>Power (W)</strong> is the rate of using or making energy: <code>W = V × A</code>.</li>
  <li><strong>Energy (Wh)</strong> is power over time: <code>Wh = W × hours</code>. 1,000 Wh is 1 kWh.</li>
</ul>
<div class="ac-example"><strong>Example:</strong> a 100 W fan on a 230 V supply draws about <code>100 ÷ 230 = 0.43 A</code>. Run for 8 hours, it uses <code>100 × 8 = 800 Wh</code>, or 0.8 kWh.</div>
<p><strong>Power sizes the inverter; energy sizes the batteries and panels.</strong> A customer can have low power but high energy, such as a small fridge running all day, or the reverse, such as a pressing iron used briefly.</p>
<p><strong>DC</strong> flows one way and comes from panels and batteries. <strong>AC</strong> alternates and is what home appliances use. In Nigeria that is about 230 V at 50 Hz. The inverter converts DC to AC.</p>`,
          quiz: [
            { q: 'A 200 W TV runs for 5 hours. How much energy does it use?', options: ['40 Wh', '205 Wh', '1,000 Wh', '200 Wh'], answer: 2, why: 'Energy = 200 W × 5 h = 1,000 Wh, or 1 kWh.' },
            { q: 'Which quantity mainly decides inverter size?', options: ['Power (W)', 'Energy (Wh)', 'Amp-hours', 'Sun hours'], answer: 0, why: 'The inverter must supply the power of everything running at once. Energy sizes storage and panels.' },
            { q: 'A 48 V battery bank supplies 2,400 W. Roughly what current flows?', options: ['5 A', '50 A', '115,200 A', '2,352 A'], answer: 1, why: 'A = W ÷ V = 2,400 ÷ 48 = 50 A.' },
          ],
        },
        {
          id: 'f2', title: 'How a solar system fits together', mins: 6,
          body: SYSTEM_DIAGRAM + `
<ul>
  <li><strong>Panels</strong> turn sunlight into DC electricity.</li>
  <li><strong>The MPPT charge controller</strong>, usually built into a hybrid inverter, finds the panels' best operating point and charges the batteries.</li>
  <li><strong>Batteries</strong> store energy for night and bad weather.</li>
  <li><strong>The inverter</strong> converts battery and solar DC into AC for the home.</li>
  <li><strong>Protection</strong> (breakers, surge devices, isolators and earthing) keeps people and equipment safe.</li>
</ul>
<p>There are three common system types:</p>
<ul>
  <li><strong>Off-grid:</strong> no public supply, so solar and batteries carry everything.</li>
  <li><strong>Hybrid:</strong> solar and batteries work alongside grid or generator charging. This is the usual choice where the grid is unreliable.</li>
  <li><strong>Grid-tied:</strong> no batteries, and it generally shuts down during a power cut.</li>
</ul>`,
          quiz: [
            { q: 'What does an MPPT controller do?', options: ['Converts AC to DC for appliances', 'Gets the most power from the panels to charge batteries', 'Measures customer energy bills', 'Earths the panel frames'], answer: 1, why: 'MPPT means maximum power point tracking: it keeps the panels at their best operating point.' },
            { q: 'Which part supplies AC power to home appliances?', options: ['Panels', 'Battery', 'Inverter', 'MC4 connector'], answer: 2, why: 'Panels and batteries are DC. The inverter makes the AC that home appliances use.' },
            { q: 'A customer has unreliable grid and wants backup at night. Which system type fits best?', options: ['Grid-tied with no batteries', 'Hybrid with batteries', 'Panels only', 'A bigger changeover switch'], answer: 1, why: 'A hybrid system stores energy and can also use grid or generator power.' },
          ],
        },
        {
          id: 'f3', title: 'Series and parallel connections', mins: 7,
          body: SERIES_DIAGRAM + `
<p>Connecting identical devices changes voltage or capacity, not the energy stored per unit.</p>
<ul>
  <li><strong>Series</strong> (positive to negative): voltages add, current stays the same.</li>
  <li><strong>Parallel</strong> (positive to positive): currents and amp-hours add, voltage stays the same.</li>
</ul>
<div class="ac-example"><strong>Batteries:</strong> four 12 V 200 Ah batteries in series make one 48 V 200 Ah string (9.6 kWh). Two such strings in parallel make 48 V 400 Ah (19.2 kWh), using 8 batteries.</div>
<div class="ac-example"><strong>Panels:</strong> five panels with 50 V Voc in series give about 250 V. Two of those strings in parallel still give 250 V, but with double the current.</div>
<p>Only combine matching devices. Mixed batteries or unequal strings can overstress the weakest unit and waste output.</p>`,
          quiz: [
            { q: 'Four 12 V 100 Ah batteries in series give:', options: ['12 V 400 Ah', '48 V 100 Ah', '48 V 400 Ah', '12 V 100 Ah'], answer: 1, why: 'Series adds voltage: 4 × 12 V = 48 V. Amp-hours stay at 100 Ah.' },
            { q: 'What happens to current in panel strings connected in parallel?', options: ['It adds', 'It stays the same', 'It reaches zero', 'It halves'], answer: 0, why: 'Parallel strings keep the same voltage while their currents add.' },
            { q: 'How many 12 V 200 Ah batteries make 48 V 400 Ah?', options: ['4', '6', '8', '12'], answer: 2, why: 'Each 48 V string needs 4 batteries, and 400 Ah needs 2 strings of 200 Ah: 8 batteries.' },
          ],
        },
        {
          id: 'f4', title: 'Sun hours and real panel output', mins: 5,
          body: `
<p>A panel's watt rating is measured under standard laboratory conditions. On a roof it will usually produce less.</p>
<p><strong>Peak sun hours (PSH)</strong> express a day's sunlight as equivalent hours at full strength (1,000 W/m²). A day with 5 PSH delivers the same solar energy as 5 hours of full sun, even though the sun is up for longer.</p>
<div class="ac-example"><strong>Example:</strong> a 615 W panel with 5 PSH and 80% real-world efficiency gives about <code>615 × 5 × 0.8 = 2,460 Wh</code> a day.</div>
<p>Output falls because of heat, dust, wiring losses, shading and panel direction. SolarIQ covers these with its <strong>Panel Efficiency</strong> setting, 80% by default.</p>
<p>Shade matters more than most customers expect. In a series string, shading on one panel can reduce the whole string's output, so check for trees, tanks and nearby walls during the site survey. Use local sun data for your site, and allow for the lower output of rainy months.</p>`,
          quiz: [
            { q: 'What does 5 peak sun hours mean?', options: ['The sun shines for only 5 hours', 'Daily sunlight equals 5 hours at 1,000 W/m²', 'Panels last 5 years', 'Panels can only charge for 5 hours'], answer: 1, why: 'PSH converts the whole day’s sunlight into equivalent hours of full-strength sun.' },
            { q: 'About how much does a 500 W panel produce with 4 PSH and 80% efficiency?', options: ['400 Wh', '1,600 Wh', '2,000 Wh', '2,500 Wh'], answer: 1, why: '500 × 4 × 0.8 = 1,600 Wh per day.' },
            { q: 'Why check for shade during a site survey?', options: ['Shade cools panels and always helps', 'One shaded panel can reduce a whole string', 'Shade only affects batteries', 'It only changes how the panels look'], answer: 1, why: 'Panels in series share current, so a shaded panel can hold back the rest of the string.' },
          ],
        },
      ],
    },
    {
      id: 'audits', icon: '📋', title: 'Load Audits', level: 'Beginner',
      desc: 'Find out what a customer really uses, because every design decision starts here.',
      lessons: [
        {
          id: 'a1', title: 'Running an audit on site', mins: 6,
          body: `
<p>A design is only as good as its load list. Walk through the property with the customer instead of guessing from a bill or the number of bedrooms.</p>
<ol>
  <li><strong>List every appliance</strong> room by room, including outdoor lights, pumps and CCTV.</li>
  <li><strong>Read the rating plate</strong> for watts. Where it isn't shown, use amps × voltage as an upper estimate.</li>
  <li><strong>Ask about real use:</strong> how many hours a day, and which items run together.</li>
  <li><strong>Agree what is backed up.</strong> Water heaters and pressing irons can make a system much bigger, so decide with the customer if they stay on it.</li>
  <li><strong>Note the site:</strong> roof space, direction, shade, cable routes, battery location and grid hours.</li>
</ol>
<p>Record what you and the customer agree. That agreed load list protects you both if they later add appliances the system wasn't designed for.</p>`,
          quiz: [
            { q: 'What is the best first source for an appliance’s power?', options: ['A guess from the room size', 'Its rating plate', 'The electricity bill', 'The roof area'], answer: 1, why: 'The rating plate gives the manufacturer’s figure for that exact appliance.' },
            { q: 'Why ask which appliances run at the same time?', options: ['It affects the inverter size', 'It sets panel colour', 'It sets the warranty period', 'It only matters for lighting'], answer: 0, why: 'The inverter must carry the combined power of loads running together.' },
            { q: 'Why agree a written load list with the customer?', options: ['It replaces the quotation', 'It records what the system was designed to power', 'It removes the need for protection', 'It lets you skip the site visit'], answer: 1, why: 'It sets clear expectations and helps if new appliances are added later.' },
          ],
        },
        {
          id: 'a2', title: 'Power, energy and motor surges', mins: 7,
          body: `
<p>Each appliance adds to two totals:</p>
<ul>
  <li><strong>Load (W)</strong> = quantity × watts.</li>
  <li><strong>Energy (Wh per day)</strong> = load × hours per day.</li>
</ul>
<p><strong>Air conditioners</strong> are often sold by horsepower: <code>1 hp ≈ 746 W</code>, so a 1.5 hp unit is about 1,119 W. SolarIQ estimates an inverter AC at about 40% of that, and it lets you edit the horsepower. Use the rating plate where you can, as real units vary.</p>
<p><strong>Motors surge.</strong> Compressors and pumps can draw several times their running power for a moment when starting. A fridge or AC that runs fine can still trip an inverter that is too small at start-up. Check the appliance data and the inverter's surge rating, especially for pumps.</p>
<p><strong>Fridges cycle.</strong> The compressor doesn't run all day, so 150 W for 24 hours overstates its energy. Your running hours should reflect the real compressor time, and rating labels showing kWh per day or year are often the better guide.</p>`,
          quiz: [
            { q: 'What is the approximate power of a 2 hp AC?', options: ['746 W', '1,492 W', '2,000 W', '200 W'], answer: 1, why: '2 × 746 W = 1,492 W.' },
            { q: 'Six 100 W fans run for 10 hours. What is their daily energy?', options: ['600 Wh', '1,000 Wh', '6,000 Wh', '60 Wh'], answer: 2, why: 'Load = 6 × 100 = 600 W; energy = 600 × 10 = 6,000 Wh.' },
            { q: 'Why can a water pump trip an inverter that handles its running power?', options: ['Pumps only use DC', 'Motors draw a starting surge', 'Water raises the voltage', 'Pumps have no rating plate'], answer: 1, why: 'A motor’s starting current can be several times its running current.' },
          ],
        },
        {
          id: 'a3', title: 'A worked audit', mins: 6,
          body: `
<p>This small home is used through the rest of the sizing course.</p>
<div class="ac-table-wrap"><table class="ac-table">
  <tr><th>Appliance</th><th>Qty</th><th>Watts</th><th>Hours</th><th>Load</th><th>Energy</th></tr>
  <tr><td>Fridge</td><td>1</td><td>150</td><td>10</td><td>150 W</td><td>1,500 Wh</td></tr>
  <tr><td>Fan</td><td>4</td><td>100</td><td>8</td><td>400 W</td><td>3,200 Wh</td></tr>
  <tr><td>LED light</td><td>10</td><td>15</td><td>6</td><td>150 W</td><td>900 Wh</td></tr>
  <tr><td>TV</td><td>2</td><td>100</td><td>6</td><td>200 W</td><td>1,200 Wh</td></tr>
  <tr><th colspan="4">Total</th><th>900 W</th><th>6,800 Wh</th></tr>
</table></div>
<p>Next, allow for losses in wiring, the inverter and the battery. SolarIQ adds 20% by default:</p>
<div class="ac-example"><strong>Adjusted energy</strong> = 6,800 × 1.20 = <strong>8,160 Wh per day</strong>.</div>
<p>Open this home in SolarIQ and check that the calculator shows the same 900 W and 8.16 kWh adjusted. Then change something, such as adding an AC, and watch how far the design moves.</p>`,
          practice: SAMPLE_HOME,
          quiz: [
            { q: 'What is the total load of this home?', options: ['150 W', '900 W', '6,800 W', '8,160 W'], answer: 1, why: '150 + 400 + 150 + 200 = 900 W.' },
            { q: 'With 20% system loss, what do 5,000 Wh become?', options: ['4,000 Wh', '5,020 Wh', '6,000 Wh', '7,000 Wh'], answer: 2, why: '5,000 × 1.20 = 6,000 Wh.' },
            { q: 'Which appliance group uses the most energy in this home?', options: ['Fridge', 'Fans', 'LED lights', 'TVs'], answer: 1, why: 'The fans use 3,200 Wh, the most of any group, because of quantity and hours.' },
          ],
        },
      ],
    },
    {
      id: 'sizing', icon: '🧮', title: 'System Sizing', level: 'Intermediate',
      desc: 'Size batteries, panels and inverters the SolarIQ way, then check the design against the data sheets.',
      lessons: [
        {
          id: 's1', title: 'Sizing the battery bank', mins: 8,
          body: `
<p>Batteries must hold the adjusted energy, allowing for how deeply they may be discharged and for their efficiency.</p>
<p><code>Ah needed = Adjusted Wh ÷ (Voltage × Efficiency × DoD) × Days of autonomy</code></p>
<ul>
  <li><strong>Efficiency:</strong> SolarIQ uses 90% for lithium and 80% for other batteries.</li>
  <li><strong>DoD (depth of discharge):</strong> how much of the capacity you plan to use, set per battery model.</li>
  <li><strong>Days of autonomy:</strong> how long the bank should carry the load.</li>
</ul>
<div class="ac-example"><strong>Our home:</strong> 8,160 Wh on a 48 V lithium system with 80% DoD and 1 day of autonomy:<br>
<code>8,160 ÷ (48 × 0.9 × 0.8) = 236.1 Ah</code> (SolarIQ displays this rounded up, as 237 Ah)<br>
With 100 Ah 48 V batteries: <code>236.1 ÷ 100 = 2.4</code>, rounded up to <strong>3 batteries</strong>.<br>
Installed bank: <code>3 × 100 Ah × 48 V = 14,400 Wh</code>.</div>
<p>Always round <strong>up</strong> to whole batteries. For 12 V batteries on a 48 V system, add complete strings of 4: needing three strings means 12 batteries.</p>`,
          practice: SAMPLE_HOME,
          quiz: [
            { q: 'A 48 V system needs 300 Ah, using 100 Ah 48 V batteries. How many?', options: ['2', '3', '4', '6'], answer: 1, why: '300 ÷ 100 = 3 batteries.' },
            { q: 'What happens to the Ah needed if days of autonomy double?', options: ['It halves', 'It stays the same', 'It doubles', 'It falls to zero'], answer: 2, why: 'Days of autonomy multiply the capacity needed.' },
            { q: 'Using 12 V 200 Ah batteries, a 48 V system needs 500 Ah. How many batteries?', options: ['3', '4', '8', '12'], answer: 3, why: '500 ÷ 200 = 2.5, so 3 strings, and each 48 V string has 4 batteries: 12.' },
          ],
        },
        {
          id: 's2', title: 'Sizing panels and strings', mins: 9,
          body: `
<p>SolarIQ sizes the panels to refill the <strong>installed battery bank</strong>, with an allowance for charging losses and daytime use.</p>
<p><code>Solar W needed = Bank Wh × (1 + 50%) ÷ Sun hours</code><br><code>Panels = Solar W ÷ Panel W ÷ Panel efficiency</code></p>
<div class="ac-example"><strong>Our home with 555 W panels, 5 sun hours and 80% efficiency:</strong><br>
<code>14,400 × 1.5 ÷ 5 = 4,320 W</code><br>
<code>4,320 ÷ 555 ÷ 0.8 = 9.7</code>, rounded up to <strong>10 panels</strong>.</div>
<p><strong>Strings:</strong> panels in series must stay below the inverter's maximum PV voltage. This 555 W panel has a Voc of 50.3 V, and a Growatt 6 kW takes up to 500 V:</p>
<div class="ac-example"><code>10 × 50.3 V = 503 V</code> is over the limit, so use <strong>2 strings of 5</strong>. That gives about 252 V per string.</div>
<p>Rounding panels down to fit equal strings can drop the count by one, and SolarIQ shows this as Panels Needed versus Panels Installed.</p>
<p><strong>A design choice to understand:</strong> a simpler method sizes panels from daily energy alone, about <code>8,160 ÷ 5 ÷ 0.8 = 2,040 W</code> here. It costs less, but refills the bank more slowly. SolarIQ's larger array recharges faster, especially on poor days, at a higher price. You should be able to explain this trade-off to a customer.</p>`,
          practice: SAMPLE_HOME,
          quiz: [
            { q: 'A 10,000 Wh bank at 5 sun hours with 50% charge loss needs how much solar?', options: ['2,000 W', '3,000 W', '5,000 W', '15,000 W'], answer: 1, why: '10,000 × 1.5 ÷ 5 = 3,000 W.' },
            { q: 'What must string voltage stay below?', options: ['The battery voltage', 'The inverter’s maximum PV voltage', '230 V', 'The panel’s wattage'], answer: 1, why: 'Too many panels in series can exceed the inverter’s PV voltage limit and damage it.' },
            { q: 'Eight panels with 50 V Voc must stay under 300 V. Which layout works?', options: ['1 string of 8', '2 strings of 4', 'Any layout', 'None'], answer: 1, why: '8 × 50 = 400 V is too high. 4 × 50 = 200 V per string is under 300 V.' },
          ],
        },
        {
          id: 's3', title: 'Sizing the inverter', mins: 7,
          body: `
<p>Two things decide the inverter: <strong>the AC load</strong> and <strong>the solar it must accept</strong>.</p>
<p><code>Required kW = Load W ÷ Power factor ÷ Inverter efficiency ÷ 1000</code>, rounded up to a whole kW.</p>
<div class="ac-example"><strong>Our home:</strong> <code>900 ÷ 0.8 ÷ 0.95 = 1,184 W</code>, which rounds up to <strong>2 kW</strong>.</div>
<p>The load alone would allow a small inverter, but the array is <code>10 × 555 W = 5,550 W</code>. The model also has to accept that much PV. A 6 kW Growatt accepts up to 8,000 W, so it fits, even though the load is much smaller.</p>
<p>Also check:</p>
<ul>
  <li><strong>Battery voltage:</strong> the inverter and bank must match.</li>
  <li><strong>Surge:</strong> can it start the motors on site?</li>
  <li><strong>Phase:</strong> is the supply single-phase or three-phase?</li>
  <li><strong>Parallel:</strong> several units can share a large load, but only on models that support it, and only up to the stated limit.</li>
</ul>`,
          practice: SAMPLE_HOME,
          quiz: [
            { q: 'A 3,000 W load with 0.8 power factor and 0.95 efficiency needs about:', options: ['2 kW', '3 kW', '4 kW', '10 kW'], answer: 2, why: '3,000 ÷ 0.8 ÷ 0.95 = 3,947 W, which rounds up to 4 kW.' },
            { q: 'Why might a 900 W home need a 6 kW inverter here?', options: ['Inverters only come in 6 kW', 'The array needs more PV input than smaller models accept', 'Fans require 6 kW', 'A bigger inverter always costs less'], answer: 1, why: 'The inverter must handle the solar input as well as the AC load.' },
            { q: 'Before running two inverters together, what must you confirm?', options: ['They are the same colour', 'The model supports parallel operation', 'The panels are all new', 'The grid is off'], answer: 1, why: 'Only certain models can run in parallel, and each has a maximum number of units.' },
          ],
        },
        {
          id: 's4', title: 'Checking a design against the data sheet', mins: 7,
          body: `
<p>A sized system still isn't ready until it passes the data-sheet checks. SolarIQ's Compatibility Check runs these for you, but you should understand each one.</p>
<ul>
  <li><strong>Inverter capacity:</strong> kW × units covers the required kW.</li>
  <li><strong>Parallel operation:</strong> the model allows that number of units.</li>
  <li><strong>Battery voltage:</strong> the bank matches the inverter.</li>
  <li><strong>PV input power:</strong> the array per inverter is within its limit.</li>
  <li><strong>PV string voltage:</strong> panels × Voc is below the maximum PV voltage.</li>
  <li><strong>PV input current:</strong> strings per MPPT × Isc is within the MPPT limit.</li>
</ul>
<div class="ac-example"><strong>Try it:</strong> open the sample home and change the inverter to a Growatt 3.5 kW. The PV input check fails because the array is larger than the model accepts. Then try other models and quantities until it shows <em>Ready for deployment</em>.</div>
<p><strong>Keep a margin.</strong> Panel voltage rises when panels are cool, and figures close to a limit leave little room for error. If a string sits right at the maximum, use fewer panels per string. Always confirm limits on the manufacturer's current data sheet, as model versions change.</p>`,
          practice: SAMPLE_HOME,
          quiz: [
            { q: 'What does the PV string voltage check compare?', options: ['Panels × Voc against the inverter’s maximum PV voltage', 'Battery Ah against panel watts', 'Load against the bill', 'Cable length against roof size'], answer: 0, why: 'String voltage must remain below the inverter’s PV voltage limit.' },
            { q: 'Three strings on 1 MPPT, with 14 A per string, draw how much?', options: ['14 A', '28 A', '42 A', '56 A'], answer: 2, why: 'Parallel strings add current: 3 × 14 = 42 A.' },
            { q: 'A string is 498 V on a 500 V input. What should you do?', options: ['Add another panel', 'Accept it with no thought', 'Reduce panels per string for more margin', 'Remove the breaker'], answer: 2, why: 'Voltage rises in cool conditions, so a design that close to the limit needs a safety margin.' },
          ],
        },
      ],
    },
    {
      id: 'equipment', icon: '🔋', title: 'Batteries & Inverters', level: 'Intermediate',
      desc: 'Choose the right battery chemistry, read data sheets, and wire banks and parallel inverters correctly.',
      lessons: [
        {
          id: 'e1', title: 'Choosing a battery type', mins: 6,
          body: `
<div class="ac-table-wrap"><table class="ac-table">
  <tr><th>Type</th><th>Default DoD in SolarIQ</th><th>Typical life</th><th>Notes</th></tr>
  <tr><td>Lithium (LiFePO4)</td><td>80–90%</td><td>10–15 years</td><td>Higher price, long life, little maintenance</td></tr>
  <tr><td>AGM</td><td>70%</td><td>4–5 years</td><td>Sealed, lower upfront cost</td></tr>
  <tr><td>Gel</td><td>80%</td><td>3–4 years</td><td>Sealed, sensitive to fast charging</td></tr>
  <tr><td>Tubular</td><td>50%</td><td>Varies by use</td><td>Often flooded: needs ventilation and water top-ups</td></tr>
</table></div>
<p>A battery's price alone can mislead. Compare <strong>cost over its life</strong>: lithium costs more at the start, but may last several times longer and deliver more usable energy per cycle.</p>
<p>Lead batteries lose life quickly if they're regularly discharged too deeply or left partly charged. Heat shortens the life of every chemistry, so install batteries somewhere cool and ventilated.</p>
<p>Life and DoD figures depend on the model, temperature and how the battery is used, so check the manufacturer's data sheet and warranty before promising anything to a customer.</p>`,
          quiz: [
            { q: 'Which option usually lasts longest?', options: ['Lithium (LiFePO4)', 'Gel', 'AGM', 'All last equally long'], answer: 0, why: 'LiFePO4 usually offers the longest life, at a higher upfront price.' },
            { q: 'A 10 kWh battery at 50% DoD gives how much usable energy?', options: ['2 kWh', '5 kWh', '8 kWh', '10 kWh'], answer: 1, why: '10 kWh × 50% = 5 kWh.' },
            { q: 'Which comparison gives a fairer view of battery value?', options: ['Case colour', 'Upfront price only', 'Cost over its life and usable energy', 'Battery weight'], answer: 2, why: 'A cheaper battery that is replaced more often can cost more overall.' },
          ],
        },
        {
          id: 'e2', title: 'Wiring battery banks safely', mins: 7,
          body: `
<p>Batteries can deliver very high fault currents. A careless connection can cause burns, fires or destroyed equipment.</p>
<ul>
  <li><strong>Match the batteries:</strong> same model, capacity and age in a bank.</li>
  <li><strong>Keep cables equal</strong> in type and length, so that batteries share current evenly.</li>
  <li><strong>Fit battery protection</strong> rated for DC and for the system's current.</li>
  <li><strong>Tighten terminals properly</strong> using the correct lugs. Loose connections heat up.</li>
  <li><strong>Check polarity</strong> with a meter before connecting to the inverter.</li>
</ul>
<p><strong>Lithium packs</strong> have a built-in battery management system (BMS) protecting the cells. Parallel them only as the manufacturer allows, and configure the communication and inverter battery settings as instructed. Don't connect lithium modules in series unless the manufacturer permits it.</p>
<p><strong>Lead batteries</strong> can release hydrogen when charging, particularly flooded types, so they need ventilation and no sparks nearby.</p>`,
          quiz: [
            { q: 'Why keep parallel battery cables equal?', options: ['So that they look tidy only', 'So that batteries share current evenly', 'To raise the voltage', 'To remove the need for a breaker'], answer: 1, why: 'Unequal cable resistance makes some batteries work harder than others.' },
            { q: 'What does a lithium battery’s BMS do?', options: ['Monitors and protects the cells', 'Tracks the sun', 'Generates AC power', 'Replaces the inverter'], answer: 0, why: 'The BMS protects against conditions such as over-voltage, under-voltage and over-current.' },
            { q: 'What should you check with a meter before connecting a bank?', options: ['Panel colour', 'Polarity and voltage', 'The customer’s bill', 'Roof pitch'], answer: 1, why: 'Reversed polarity can seriously damage equipment.' },
          ],
        },
        {
          id: 'e3', title: 'Reading an inverter data sheet', mins: 7,
          body: `
<p>Before you choose a model, find these figures on its data sheet.</p>
<ul>
  <li><strong>Rated output (kW/kVA):</strong> the continuous power, which is different from surge power.</li>
  <li><strong>Battery voltage:</strong> commonly 12, 24 or 48 V, or high-voltage on some models.</li>
  <li><strong>Max PV power:</strong> the most array power per inverter.</li>
  <li><strong>Max PV voltage:</strong> the absolute limit for string voltage.</li>
  <li><strong>MPPT voltage range:</strong> the window where tracking works well. Keep string operating voltage inside it.</li>
  <li><strong>MPPT count and current:</strong> the number of trackers and the amps each accepts.</li>
  <li><strong>Phase:</strong> single or three-phase input and output.</li>
  <li><strong>Parallel limit:</strong> how many units can run together.</li>
</ul>
<div class="ac-example"><strong>Example:</strong> an inverter with 2 MPPTs at 16 A each can take one 14 A string on each tracker. Two 14 A strings on one tracker would be 28 A, which is over the limit.</div>
<p>SolarIQ's Price Lists hold these figures for each model, and you can correct them there if a new version changes. Maximum current is one reason to split strings evenly across trackers.</p>`,
          quiz: [
            { q: 'A tracker accepts 16 A. Can it take two 14 A strings in parallel?', options: ['Yes, 14 A is under 16 A', 'No, that makes 28 A', 'Yes, current does not add', 'Only at night'], answer: 1, why: 'Parallel strings add current: 14 + 14 = 28 A, above the limit.' },
            { q: 'What is the rated output?', options: ['The continuous power', 'The peak for a moment', 'The panel wattage', 'The battery capacity'], answer: 0, why: 'Rated output is continuous. Surge is a short overload capability.' },
            { q: 'Where should string operating voltage stay for good tracking?', options: ['Inside the MPPT range', 'Above the maximum voltage', 'Below battery voltage', 'At exactly 230 V'], answer: 0, why: 'The MPPT range is where the inverter can track the panels effectively.' },
          ],
        },
        {
          id: 'e4', title: 'Parallel inverter systems', mins: 6,
          body: `
<p>Running inverters in parallel increases capacity and can help keep part of a system running through a fault, depending on the setup.</p>
<div class="ac-example"><strong>Example:</strong> a site requiring 12 kW could use two 6 kW units, if the model supports parallel operation. SolarIQ works out the unit count, and warns you if it goes beyond the model's limit.</div>
<p>Good practice for parallel systems:</p>
<ul>
  <li>Use <strong>identical models and firmware</strong>, as the manufacturer requires.</li>
  <li>Connect the <strong>communication cables</strong> and set each unit's parallel settings as instructed.</li>
  <li>Keep <strong>AC and battery cables equal</strong> in type and length for each inverter.</li>
  <li>Use a suitable <strong>busbar or panel boxes</strong> for larger systems. SolarIQ's accessories list adds AC and DC panel boxes and a battery busbar above 4 units.</li>
  <li><strong>Feed each inverter its own PV strings</strong> unless the manual allows otherwise.</li>
</ul>
<p>Always follow the exact commissioning sequence in the manufacturer's manual. It differs between brands, and doing it wrong can damage the units.</p>`,
          quiz: [
            { q: 'What do parallel inverters mainly add?', options: ['Battery voltage', 'Power capacity', 'Sun hours', 'Panel efficiency'], answer: 1, why: 'Parallel units share the AC load, increasing total capacity.' },
            { q: 'What should parallel inverters normally share?', options: ['Identical model and compatible firmware', 'Different brands', 'Random cable lengths', 'Only one earth for the whole street'], answer: 0, why: 'Manufacturers usually require matching units so that they synchronise correctly.' },
            { q: 'Whose commissioning steps should you follow?', options: ['Any installer’s', 'The manufacturer’s manual', 'Whichever is quickest', 'None are needed'], answer: 1, why: 'Sequences differ by brand, and the manual is the authority.' },
          ],
        },
      ],
    },
    {
      id: 'install', icon: '🦺', title: 'Installation & Safety', level: 'Intermediate',
      desc: 'Protect people first, then choose protection and cables, and commission systems properly.',
      lessons: [
        {
          id: 'i1', title: 'Safety on every job', mins: 8,
          body: `
<div class="ac-warning"><strong>Electricity, batteries and roof work can kill.</strong> These lessons don't qualify anyone to do electrical work. Students and trainees should work only under a competent, qualified supervisor, and all work must follow the applicable wiring regulations and manufacturer instructions.</div>
<ul>
  <li><strong>Panels are live in daylight.</strong> They can't be switched off, and strings can reach hundreds of volts DC.</li>
  <li><strong>DC arcs are dangerous.</strong> Never open MC4 connectors under load. Isolate first.</li>
  <li><strong>Batteries remain live</strong> even when everything else is off. Remove jewellery and use insulated tools.</li>
  <li><strong>Isolate, lock off and test.</strong> Isolate AC, PV and battery, then prove dead with a tested meter before touching conductors. Inverter capacitors can stay charged after shutdown, so wait the time stated in the manual.</li>
  <li><strong>Working at height:</strong> check roof strength and use a secure ladder and fall protection. Never work on a roof alone or in rain.</li>
  <li><strong>Wear the right PPE:</strong> insulated gloves, eye protection, safety boots and a helmet, as the job requires.</li>
</ul>
<p>If something looks wrong, stop and ask. No deadline is worth an injury.</p>`,
          quiz: [
            { q: 'When are solar panels live?', options: ['Only when the inverter is on', 'Whenever light reaches them', 'Only at noon', 'Only when connected to the grid'], answer: 1, why: 'Panels produce voltage in daylight whether or not the system is switched on.' },
            { q: 'What should you do before touching conductors?', options: ['Assume they are off', 'Isolate, lock off and prove dead with a meter', 'Touch them quickly', 'Ask the customer'], answer: 1, why: 'Only testing proves that a conductor is dead.' },
            { q: 'Why not open MC4 connectors under load?', options: ['It wastes solar', 'A dangerous DC arc can form', 'It voids the bill', 'They become too cold'], answer: 1, why: 'DC arcs don’t easily extinguish and can cause burns and fires.' },
          ],
        },
        {
          id: 'i2', title: 'Protection and earthing', mins: 7,
          body: `
<p>Protection devices limit damage when something goes wrong. Each must suit the circuit's type, voltage and current.</p>
<ul>
  <li><strong>PV breaker or isolator:</strong> DC-rated at or above the string voltage. A common sizing rule is <code>Isc × strings in parallel × 1.25</code>.</li>
  <li><strong>Battery protection:</strong> DC breaker or fuse, rated for the current and fault level. SolarIQ picks an MCCB or DC breaker by battery type and size.</li>
  <li><strong>AC breakers:</strong> at the inverter input and output.</li>
  <li><strong>Surge protection:</strong> on both the DC and AC sides.</li>
  <li><strong>By-pass changeover:</strong> lets you take the inverter out for service without losing the supply.</li>
</ul>
<div class="ac-example"><strong>Example:</strong> one string with 14.18 A Isc: <code>14.18 × 1.25 = 17.7 A</code>, so choose the next standard size, 20 A.</div>
<p><strong>AC breakers can't be assumed safe on DC.</strong> Always use DC-rated devices on DC circuits, and check polarity marks where they apply.</p>
<p><strong>Earthing:</strong> bond panel frames, mounting rails and metal enclosures to a proper earthing system, following local regulations and the inverter manual. Test the earth resistance where you can.</p>`,
          quiz: [
            { q: 'Two parallel strings at 14 A: what is the rule-of-thumb current for the breaker?', options: ['14 A', '17.5 A', '28 A', '35 A'], answer: 3, why: '14 × 2 × 1.25 = 35 A.' },
            { q: 'Why use DC-rated breakers on DC circuits?', options: ['They look different', 'AC-only breakers may not safely break a DC arc', 'They are always cheaper', 'They raise the voltage'], answer: 1, why: 'DC has no natural zero crossing, so arcs are harder to break.' },
            { q: 'What does a by-pass changeover allow?', options: ['Charging panels at night', 'Service without losing the supply', 'Doubling battery capacity', 'Skipping earthing'], answer: 1, why: 'It routes the load past the inverter during maintenance.' },
          ],
        },
        {
          id: 'i3', title: 'Choosing cables', mins: 7,
          body: `
<p>A cable must carry its current without overheating and without losing too much voltage.</p>
<p><code>Voltage drop ≈ 2 × Length (m) × Current (A) × 0.0175 ÷ Area (mm²)</code></p>
<p>This uses copper's resistance, and the 2 covers the out and return lengths.</p>
<div class="ac-example"><strong>PV string:</strong> 30 m of 6 mm² at 10 A: <code>2 × 30 × 10 × 0.0175 ÷ 6 = 1.75 V</code>. On a 250 V string, that's only 0.7%.</div>
<div class="ac-example"><strong>Battery:</strong> 5,000 W at 48 V is about 104 A. Over 2 m of 25 mm²: <code>2 × 2 × 104 × 0.0175 ÷ 25 = 0.29 V</code>, or 0.6%.</div>
<p>Battery circuits carry high current at low voltage, so they need short, thick cables. PV strings carry lower current at high voltage, which is why long panel runs can use thinner cable.</p>
<p>As a guide, many designers aim for around 1–3% drop, but you must also check the cable's current rating for its installation method and temperature. Use solar-rated cable outdoors, protect it from sun and damage in trunking, and use the correct crimped lugs and MC4 tools.</p>`,
          quiz: [
            { q: 'What happens to voltage drop if cable length doubles?', options: ['It halves', 'It doubles', 'It stays the same', 'It disappears'], answer: 1, why: 'Voltage drop is proportional to length.' },
            { q: 'Why do battery cables tend to be thick?', options: ['Low voltage means high current', 'Batteries are heavy', 'They need to look strong', 'To raise the voltage'], answer: 0, why: 'For the same power, lower voltage means higher current.' },
            { q: '20 m of 4 mm² at 8 A has about what drop?', options: ['0.35 V', '1.4 V', '2.8 V', '14 V'], answer: 1, why: '2 × 20 × 8 × 0.0175 ÷ 4 = 1.4 V.' },
          ],
        },
        {
          id: 'i4', title: 'Commissioning and handover', mins: 6,
          body: `
<p>Before you leave a site, prove that the system works and that the customer can use it.</p>
<p><strong>Before power-up:</strong></p>
<ul>
  <li>Check every connection is tight and correctly labelled.</li>
  <li>Measure each string's voltage and polarity. Compare it with your expected Voc.</li>
  <li>Measure the battery voltage and polarity.</li>
  <li>Confirm breakers, earthing and surge devices are installed.</li>
</ul>
<p><strong>Power-up, following the manual's sequence:</strong></p>
<ul>
  <li>Set the battery type and charging settings on the inverter.</li>
  <li>Confirm solar charging, battery operation and the switch between grid and battery.</li>
  <li>Run the real loads, including motors, and check nothing trips.</li>
</ul>
<p><strong>Handover:</strong></p>
<ul>
  <li>Show the customer the display, safe shutdown and which loads to avoid.</li>
  <li>Hand over the warranty details, load list and your contact information.</li>
  <li>Record your measurements and agree the first maintenance visit.</li>
</ul>`,
          quiz: [
            { q: 'What should a measured string voltage be compared with?', options: ['The expected Voc for that string', 'The customer’s bill', '230 V AC', 'The panel’s price'], answer: 0, why: 'A large difference can reveal wrong wiring or a faulty panel.' },
            { q: 'What should be tested during commissioning?', options: ['Only the lights', 'The real loads, including motors', 'Nothing', 'Only panel cleanliness'], answer: 1, why: 'Real motor surges can reveal problems that small loads don’t.' },
            { q: 'What should the customer be shown at handover?', options: ['How to open the inverter', 'The display and safe shutdown', 'How to rewire breakers', 'How to bypass protection'], answer: 1, why: 'Customers need safe, simple operation, not internal electrical work.' },
          ],
        },
      ],
    },
    {
      id: 'selling', icon: '💼', title: 'Quoting & Selling', level: 'Beginner',
      desc: 'Turn a good design into a clear, honest quote and a customer who trusts you.',
      lessons: [
        {
          id: 'q1', title: 'From audit to a clear quote', mins: 6,
          body: `
<p>A clear quote shows the customer what they are buying, and gives you a record of what you promised.</p>
<ul>
  <li><strong>Name the real equipment:</strong> brand, model and quantity of inverter, panels and batteries.</li>
  <li><strong>List the accessories:</strong> breakers, cables and mounting, as SolarIQ does automatically.</li>
  <li><strong>State the other costs:</strong> installation, logistics and any free support included.</li>
  <li><strong>Add terms:</strong> how long the price is valid, payment stages and warranties.</li>
  <li><strong>Include the design basis:</strong> the load and energy it was sized for.</li>
</ul>
<p>Before sending a quote, check that the Compatibility Check shows <em>Ready for deployment</em>, confirm prices are current in Price Lists, and make sure your company details are correct in Settings.</p>
<p>Prices of imported equipment can change quickly, so never let a quote stay open without a validity date.</p>`,
          practice: SAMPLE_HOME,
          quiz: [
            { q: 'Why name exact models on a quote?', options: ['It makes the page longer', 'The customer knows exactly what they are buying', 'It removes the need for an audit', 'It is never useful'], answer: 1, why: 'Specific models make the offer clear and comparable.' },
            { q: 'Why give a quote a validity period?', options: ['Equipment prices can change', 'To confuse the customer', 'Panels expire in 30 days', 'It replaces the warranty'], answer: 0, why: 'A validity date protects you when supplier prices move.' },
            { q: 'What should you check before sending a SolarIQ quote?', options: ['Compatibility Check and current prices', 'Only the theme colour', 'The customer’s neighbours', 'Nothing'], answer: 0, why: 'They confirm the design works and the price is correct.' },
          ],
        },
        {
          id: 'q2', title: 'Explaining options and payback', mins: 7,
          body: `
<p>Many customers decide on the upfront price alone. Your job is to help them understand what they're getting for it, without pressure.</p>
<p><strong>Good, Better, Best</strong> gives real choices: a lower-cost battery option, a longer-life option, and more days of backup. Explain the differences in everyday terms: <em>“This runs your fridge, fans and lights through the night.”</em></p>
<p><strong>Payback</strong> compares the system with what they spend now:</p>
<div class="ac-example"><code>Payback years = System cost ÷ Yearly energy spend</code><br>A ₦6,000,000 system replacing ₦1,500,000 a year of fuel and grid costs pays back in about <strong>4 years</strong>.</div>
<p>Be honest about the limits of that figure. It's an estimate that depends on fuel prices, usage and battery replacement.</p>
<p><strong>Don't oversell:</strong></p>
<ul>
  <li>Don't promise that an undersized system will run everything.</li>
  <li>Explain how cloudy weather affects it.</li>
  <li>Be clear about what the warranty covers, and for how long.</li>
</ul>
<p>Trust earns referrals, and referrals are often an installer's cheapest source of new work.</p>`,
          quiz: [
            { q: 'A ₦4,000,000 system saves ₦800,000 a year. What is the simple payback?', options: ['2 years', '4 years', '5 years', '8 years'], answer: 2, why: '4,000,000 ÷ 800,000 = 5 years.' },
            { q: 'What is an honest way to present payback?', options: ['As a guaranteed figure', 'As an estimate that depends on usage and prices', 'Hide it entirely', 'Quote the shortest number you can'], answer: 1, why: 'Fuel prices, usage and replacements all change the result.' },
            { q: 'What is the main purpose of Good/Better/Best?', options: ['To give real choices at different budgets', 'To confuse the customer', 'To hide the main price', 'To avoid an audit'], answer: 0, why: 'Clear options help the customer choose what fits their needs and budget.' },
          ],
        },
        {
          id: 'q3', title: 'Follow-up and repeat business', mins: 5,
          body: `
<p>Many jobs are won by whoever follows up politely and on time.</p>
<ul>
  <li><strong>Log every lead</strong> in SolarIQ's CRM Pipeline, with a follow-up date and notes.</li>
  <li><strong>Follow up within a few days</strong> of sending a quote, and ask what's holding them back.</li>
  <li><strong>Move leads through the stages,</strong> so you can see what needs attention.</li>
  <li><strong>After installation,</strong> check in at the first month and plan regular maintenance.</li>
  <li><strong>Ask happy customers</strong> for a referral and permission to use photos of the job.</li>
</ul>
<p>Maintenance visits are also useful for the customer: cleaning panels, checking connections and reviewing battery health can catch problems early. Offer them clearly as part of your service.</p>`,
          quiz: [
            { q: 'What should you record for each lead?', options: ['Only the name', 'Follow-up date and notes', 'Nothing until they pay', 'Their neighbour’s address'], answer: 1, why: 'Dates and notes make sure that no lead is forgotten.' },
            { q: 'When is a good time to ask for a referral?', options: ['Before sending a quote', 'After a successful installation', 'During a fault', 'Never'], answer: 1, why: 'A satisfied customer with a working system is most likely to recommend you.' },
            { q: 'What should a maintenance visit include?', options: ['Cleaning panels and checking connections', 'Removing the breakers', 'Selling a second roof', 'Turning off earthing'], answer: 0, why: 'Routine checks catch problems early and protect the system.' },
          ],
        },
      ],
    },
  ];

  return { courses, passRatio: 2 / 3 };
})();
