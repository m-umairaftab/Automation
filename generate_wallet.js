const { ethers } = require("ethers");

async function generateWallet() {
  // Step 1: Generate a random mnemonic (BIP-39 standard seed phrase)
  const wallet = ethers.Wallet.createRandom();
  const mnemonic = wallet.mnemonic.phrase;
  console.log("Generated Mnemonic:", mnemonic);

  // Step 2: Create a new wallet instance from the mnemonic
  const hdNode = ethers.HDNodeWallet.fromPhrase(mnemonic);

  // Step 3: Get the private and public keys from the HDNodeWallet
  const privateKey = hdNode.privateKey;
  const publicKey = hdNode.address;

  console.log("Private Key:", privateKey);
  console.log("Public Address:", publicKey); // 0x02ccc16c9433Ac8788555e999Fe0b6b1241a4A1c
}

generateWallet();
