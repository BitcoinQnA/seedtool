// Entry point bundled with esbuild into js/lib/message.js by build_message.js.
// Exposes a global `messageSigning` with both BIP-137 and BIP-322 sign/verify.
//
// BIP-137 is bitcoinjs-message (legacy P2PKH-style signed messages, also
// supports P2WPKH-in-P2SH via "address type" header byte tricks).
// BIP-322 is bip322-js (works for any address type including P2TR).

const bitcoinjsMessage = require('bitcoinjs-message');
const { Signer, Verifier, BIP322 } = require('bip322-js');
// bip322-js's own copy of bitcoinjs-lib, so the patched transaction below is the same class it uses.
const bitcoin = require('bip322-js/node_modules/bitcoinjs-lib');

// bip322-js 3.0.0 builds the BIP-322 to_spend transaction as a PSBT and calls
// extractTransaction(). Its input spends nothing (prevout 000...000:0xffffffff),
// so there is no UTXO amount. bitcoinjs-lib up to 6.1.7 counted that as zero;
// 6.1.10, pulled in for GHSA-8vv3-6qpc-gpw6, throws "Need a Utxo input item for
// input #0", which broke BIP-322 signing and verifying. Build the same
// transaction directly instead, exactly as BIP-322 specifies it.
BIP322.buildToSpendTx = function buildToSpendTx(message, scriptPublicKey) {
  const messageHash = this.hashMessage(message);
  const scriptSig = Buffer.concat([Buffer.from([0x00, 0x20]), Buffer.from(messageHash)]);
  const tx = new bitcoin.Transaction();
  tx.version = 0;
  tx.locktime = 0;
  tx.addInput(Buffer.alloc(32), 0xffffffff, 0, scriptSig);
  tx.setWitness(0, []);
  tx.addOutput(Buffer.from(scriptPublicKey), 0);
  return tx;
};

// Keep `this` bound to the original classes - bip322-js's static methods reference
// `this.checkPubKeyCorrespondToAddress` and similar siblings internally.
module.exports = {
  bip137: {
    sign: bitcoinjsMessage.sign.bind(bitcoinjsMessage),
    verify: bitcoinjsMessage.verify.bind(bitcoinjsMessage),
    magicHash: bitcoinjsMessage.magicHash.bind(bitcoinjsMessage),
  },
  bip322: {
    sign: (...args) => Signer.sign(...args),
    verify: (...args) => Verifier.verifySignature(...args),
  },
};
