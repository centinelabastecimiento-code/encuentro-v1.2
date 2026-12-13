import test from 'node:test';import assert from 'node:assert/strict';
import {validAdminPin,issueAdminToken,verifyAdminToken,SESSION_MS} from '../lib/admin-auth.js';
const secret='x'.repeat(32),pin='012345',now=Date.now();
test('PIN exactamente seis dígitos, incluidos ceros iniciales',()=>{assert(validAdminPin(pin));assert(!validAdminPin('12345'));assert(!validAdminPin('1234567'));assert(!validAdminPin(123456));assert(!validAdminPin('12a456'));});
test('sesión firmada y caducidad',()=>{const t=issueAdminToken(secret,pin,'evento',now);assert(verifyAdminToken(t,secret,pin,'evento',now));assert(!verifyAdminToken(t,secret,'123456','evento',now));assert(!verifyAdminToken(t,secret,pin,'otro',now));assert(!verifyAdminToken(t+'x',secret,pin,'evento',now));assert(!verifyAdminToken(t,secret,pin,'evento',now+SESSION_MS));assert(!verifyAdminToken(pin,secret,pin,'evento',now));assert(!verifyAdminToken(secret,secret,pin,'evento',now));});
