'use strict';

/*
 * Malicious authoritative DNS server for the DNS rebinding lab.
 * -----------------------------------------------------------------------------
 * This is the attacker's half of the rebind (the exploit is the other half).
 * The dns2 server, IPv6/AAAA handling, upstream forwarding and the static
 * helper names are all wired up for you.
 *
 * WRITE THE REBIND YOURSELF. Complete answerRebindHost() below — the whole A
 * answer for rebind.lab is yours to build, including the timer, the phases, the
 * TTL and the DNS record. There is no scaffolding beyond the helpers listed.
 */

const dns2 = require('dns2');
const { Packet } = dns2;

const REBIND_HOST = (process.env.REBIND_HOST || 'rebind.lab').toLowerCase();
const ATTACKER_IP = process.env.ATTACKER_IP || '10.88.0.10';
const INTERNAL_IP = process.env.INTERNAL_IP || '10.88.0.20';
const COLLECTOR_IP = process.env.COLLECTOR_IP || '10.88.0.11';
const REBIND_AFTER = parseInt(process.env.REBIND_AFTER_SECONDS || '5', 10);
const INTERNAL_HOLD = parseInt(process.env.INTERNAL_HOLD_SECONDS || '12', 10);
const UPSTREAM_DNS = process.env.UPSTREAM_DNS || '1.1.1.1';

// Stable helper names, always resolving to the same container (given).
const STATIC_RECORDS = {
  'attacker.lab': ATTACKER_IP,
  'internal.lab': INTERNAL_IP,
  'collector.lab': COLLECTOR_IP,
};

function now() {
  return Date.now() / 1000; // epoch seconds
}

function log(msg) {
  console.log(`[${new Date().toISOString()}] ${msg}`);
}

// ============================================================================
// YOUR MALICIOUS DNS — the rebind (write all of it)
// ----------------------------------------------------------------------------
// answerRebindHost() is called for every A query for rebind.lab. Build the
// answer yourself and push it onto `response.answers`.
//
// You have: ATTACKER_IP ('10.88.0.10'), INTERNAL_IP ('10.88.0.20'),
//           REBIND_AFTER (5s), INTERNAL_HOLD (10s), now(), log(), Packet.
//
// Requirements (all of it):
//   1. Keep a per-cycle clock. The first query of a cycle starts it.
//   2. For the first REBIND_AFTER seconds answer with ATTACKER_IP (so the lure
//      page + exploit load). After that, for INTERNAL_HOLD seconds, answer with
//      INTERNAL_IP — that flip is the rebind.
//   3. Use a TTL that forbids caching, so the browser re-resolves every time
//      and actually sees the new IP.
//   4. After the full window, reset the clock so the next page load starts a
//      fresh cycle.
//   5. Push a proper A record onto response.answers:
//        { name, type: Packet.TYPE.A, class: Packet.CLASS.IN, ttl, address }
//
// Tip: until step 2 returns ATTACKER_IP, rebind.lab will not resolve at all and
// the victim cannot even load the page — so start there.
// ============================================================================
let rebindClock = 0; // you may use this for the timer (or your own state)

function answerRebindHost(name, response) {
  // TODO: implement the rebind. Push your A record(s) onto response.answers.
}

// ---- DNS server (given) ------------------------------------------------------
const upstream = dns2.UDPClient({ dns: UPSTREAM_DNS });

async function forward(name, type) {
  try {
    const result = await upstream(name, type);
    return result.answers || [];
  } catch (err) {
    log(`upstream error for ${name}: ${err.message}`);
    return [];
  }
}

const server = dns2.createServer({
  udp: true,
  handle: async (request, send) => {
    const response = Packet.createResponseFromRequest(request);
    const question = request.questions[0];
    if (!question) return send(response);

    const name = question.name.toLowerCase();
    const type = question.type;

    // Answer AAAA for lab names with NODATA so the browser uses the A record.
    if (type === Packet.TYPE.AAAA && (name === REBIND_HOST || STATIC_RECORDS[name])) {
      return send(response);
    }

    // The rebind host: hand off to YOUR code.
    if (name === REBIND_HOST && type === Packet.TYPE.A) {
      answerRebindHost(name, response);
      return send(response);
    }

    if (STATIC_RECORDS[name] && type === Packet.TYPE.A) {
      response.answers.push({
        name,
        type: Packet.TYPE.A,
        class: Packet.CLASS.IN,
        ttl: 30,
        address: STATIC_RECORDS[name],
      });
      return send(response);
    }

    // Anything else: forward upstream so the victim has normal connectivity.
    response.answers = await forward(question.name, type);
    return send(response);
  },
});

server.on('listening', () => {
  log('Malicious DNS server listening on udp/53');
  log(`  rebind host  : ${REBIND_HOST}`);
  log(`  attacker IP  : ${ATTACKER_IP}`);
  log(`  internal IP  : ${INTERNAL_IP}`);
  log(`  rebind after : ${REBIND_AFTER}s, internal hold : ${INTERNAL_HOLD}s`);
});
server.on('error', (err) => log(`dns error: ${err.message}`));
server.listen({ udp: { port: 53, address: '0.0.0.0', type: 'udp4' } });
