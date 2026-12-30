// La planilla que arma crearPlanilla() sirve para trabajar y no trae usuarios ni claves.
const fs = require('fs'), vm = require('vm'), assert = require('assert'), { crear } = require('./mock');
const hojas = {}, ctx = { console: { log() {} } };
ctx.SpreadsheetApp = { getActiveSpreadsheet: () => ({ getSheetByName: n => hojas[n] || null, insertSheet: n => { const h = { filas: [] }; hojas[n] = h; return { getRange: (a, b, r, c) => ({ setNumberFormat() {}, setValues(v) { assert(v.length === r && v.every(x => x.length === c)); h.filas = v; } }), setFrozenRows() {} }; } }) };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(__dirname + '/../apps-script/Code.gs', 'utf8') + '\n;crearPlanilla();', ctx);
assert.strictEqual(Object.keys(hojas).length, 8); assert.strictEqual(hojas.usuarios.filas.length, 1);
assert.throws(() => vm.runInContext('crearPlanilla()', ctx), /ya tiene la hoja/);
const datos = {}; for (const n in hojas) datos[n] = hojas[n].filas.map(f => [...f]);
datos.usuarios.push(['Persona Inventada', 'direccion@ejemplo.test', 'Senior', 'clave-inventada-larga', 'Activo']);
const m = crear(datos); m.setAhora(Date.parse('2026-10-26T13:00:00Z'));
const i = m.llamar({ accion: 'inicio' }); assert(i.ok && i.negocio.nombre === 'Estudio Ejemplo' && i.negocio.rubro === 'contador' && i.servicios.length === 3);
const r = m.llamar({ accion: 'reservar', servicio_id: 'S3', recurso_id: 'R1', fecha: '2026-10-27', hora: '10:00', nombre: 'Laura Prueba', tel: '2615551234', consentimiento: true }); assert(r.ok, JSON.stringify(r));
const t = m.llamar({ accion: 'login', email: 'direccion@ejemplo.test', clave: 'clave-inventada-larga' }); assert(t.ok);
assert.strictEqual(m.llamar({ accion: 'agenda', token: t.token, desde: '2026-10-01', hasta: '2026-10-31' }).turnos.length, 1);
assert(!m.llamar({ accion: 'login', email: 'dueno@ejemplo.test', clave: 'ejemplo-1234' }).ok);
console.log('planilla nueva: bien');
