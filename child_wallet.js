const { ethers } = require("ethers");

// Example mnemonic (BIP-39 seed phrase)
const mnemonic = "";

const childWallet = ethers.HDNodeWallet.fromPhrase(
  mnemonic,
  "m/44'/60'/0'/0/0"
);

console.log("Child Wallet Address:", childWallet.address);
console.log("Child Wallet Private Key:", childWallet.privateKey);

/**  
 for (let i = 0; i < 11; i++) {
  const childWallet = ethers.HDNodeWallet.fromPhrase(
    mnemonic,
    `m/44'/60'/0'/0/${i}`
  );

  console.log(`Child Wallet ${i + 1} Address:`, childWallet.address);
  console.log(`Child Wallet ${i + 1} Private Key:`, childWallet.privateKey);
} 
 */
