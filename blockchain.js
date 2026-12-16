// Importing the crypto module for hashing
const crypto = require("crypto");

class SimpleBlock {
    constructor(blockIndex, timestamp, blockData, previousBlockHash = "") {

        // metadata (header)
        this.blockHeader = {
            index: blockIndex, // block's position
            timestamp, // when was block created
            previousHash: previousBlockHash, // hash of the previous block
            hash: "", // this block's unique fingerprint (to be  generated later)
            nonce: 0, // a random number used during mining

        };

        // stores the actual data
        this.blockBody = {
            data: blockData, // the actual information stored in the block
        };

        this.blockHeader.hash = this.generateHash();
    }


    // Generates unique hash
    generateHash() {

        // extract key information from the header
        const { index, timestamp, previousHash, nonce } = this.blockHeader;

        // convert the block's data to a string
        const dataString = JSON.stringify(this.blockBody.data);

        // generate a SHA-256 hash from the block's key detail
        return crypto
            .createHash("sha256")
            .update(index + timestamp + previousHash + dataString + nonce)
            .digest("hex");
    }


mineBlock(difficultyLevel) {
    while( // this loop keeps running until the block's hash meets the difficulty criteria
        this.blockHeader.hash.substring(0, difficultyLevel) !== // checks if the hash startswith enough zeros
        Array(difficultyLevel + 1).join("0")  // generated a string of zeros equal to the difficulty level
    ){
        // each time loop runs the nonce is incremented
        this.blockHeader.nonce++; 
        this.blockHeader.hash = this.generateHash(); // this hash is recalculated with theupdated `nonce`
    }   // Once a valid hash is found, the loop exits, and the hash is logged:

    console.log(`Block mined with hash: ${this.blockHeader.hash}`);
}    }

// creating a new block
const firstBlock = new SimpleBlock(0, Date.now(), "Genesis block", "0");
console.log("Here is your first block with a hash:", firstBlock);

//Mining the new block
const newBlock = new SimpleBlock(1, Date.now(), "This is a mined block", firstBlock.blockHeader.hash);
console.log("Mining the new block...");
newBlock.mineBlock(2); // difficulty level of 2

// Displaying the mined block
console.log("Here is your mined block:", newBlock);

class SimpleBlockchain{
    constructor() {
        // the blockchain starts with the genesis block
        this.chain = [this.createGenesisBlock()];
    }

    // Method to create the genesis block
    createGenesisBlock() {
        console.log("Creating the genesis block...");
        return new SimpleBlock(0, Date.now(),"Genesis Block", "0");
    }

    getLatestblock(){
        // retrieves the most recent block in the chain
        return this.chain[this.chain.length - 1];
    }

    addNewBlock(newBlock){
        // Link the  new block to the latest block in the chain.
        // links the `previous hash` of the new block to the `hash` of the latest block
        newBlock.blockHeader.previousHash = this.getLatestblock().blockHeader.hash;
    
        // mine the new block 
        console.log(`Mining a new block with difficulty 2....`);
        newBlock.mineBlock(2);

        // add the newly mined block to the chain
        this.chain.push(newBlock);
        console.log("Block successfully added to the blockchain");
    }

    validateBlockchain(){

        // HASH CHECK: it recalculates the block's hash based on its data and compares it with stored hash.
        // stored hash: old fingerprint 
        // generateHash(): new fingerprint
        console.log("\nValidating the blockchain...");
        for (let i = 1; i < this.chain.length; i++){
          const currentBlock = this.chain[i];
          const previousBlock = this.chain[i - 1];

          if(currentBlock.blockHeader.hash !== currentBlock.generateHash()){
            console.log(`Block ${i} has been tampered with!`);
            return false;
          }


        // CHAIN CHECK: it verifies that each block's `previousHash` matches the `hash` of the proceding block.
        if (currentBlock.blockHeader.previousHash !== previousBlock.blockHeader.hash){
            console.log(`Block $(i) is not linked to the previous block!`);
            return false;
          }
        }

        console.log("Blockchain is valid!");
        return true;
        
    }
}
   
// Testing the blockchain validation

// Instantiate a new blockchain
const myBlockchain = new SimpleBlockchain(); // Create a blockchain starting with the genesis block

// Add new blocks to the blockchain
const block1 = new SimpleBlock(1, Date.now(), "First block after genesis"); // First block after genesis
myBlockchain.addNewBlock(block1); // Mine and add the block to the chain

const block2 = new SimpleBlock(2, Date.now(), "Second block after genesis"); // Second block with user data
myBlockchain.addNewBlock(block2); // Mine and add the block to the chain

// Validate the blockchain before tampering
console.log("\nValidating blockchain before tampering:");
myBlockchain.validateBlockchain(); // Should return "Blockchain is valid!"

// Simulate tampering with block1's data
console.log("\nTampering with Block 1...");
block1.blockBody.data = "Tampered Data"; // Change the data in block1

// Validate the blockchain after tampering
console.log("\nValidating blockchain after tampering:");
myBlockchain.validateBlockchain(); // Should detect the tampering and return false

       
