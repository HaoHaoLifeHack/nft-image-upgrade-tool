import opensea from '@api/opensea';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.OPENSEA_API_KEY;
const settings = JSON.parse(fs.readFileSync('./setting.json', 'utf8'));

opensea.auth(API_KEY);

const utils = {
    delay: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
    
    loadProgress: () => {
        try {
            return fs.existsSync(settings.progressFile) 
                ? JSON.parse(fs.readFileSync(settings.progressFile, 'utf8'))
                : { completed: [], failed: [] };
        } catch {
            return { completed: [], failed: [] };
        }
    },
    
    saveProgress: (progress) => {
        fs.writeFileSync(settings.progressFile, JSON.stringify(progress, null, 2));
    }
};

async function refreshNFT(tokenId) {
    for (let attempt = 0; attempt < settings.maxRetries; attempt++) {
        try {
            await opensea.refresh_nft({
                chain: settings.chain,
                address: settings.contractAddress,
                identifier: tokenId.toString()
            });
            return { success: true };
        } catch (error) {
            if (attempt === settings.maxRetries - 1) {
                return { success: false, error: error.message };
            }
            await utils.delay(settings.delayMs * 2);
        }
    }
}

async function main() {
    const progress = utils.loadProgress();
    const completed = new Set(progress.completed);
    
    console.log(`== Start processing ${settings.totalSupply} NFTs ==`);
    
    for (let i = 1; i <= settings.totalSupply; i++) {
        if (completed.has(i)) continue;
        
        const result = await refreshNFT(i);
        
        if (result.success) {
            completed.add(i);
            progress.completed.push(i);
            console.log(`✅ #${i} (${completed.size}/${settings.totalSupply})`);
        } else {
            progress.failed.push({ tokenId: i, error: result.error });
            console.error(`❌ #${i}: ${result.error}`);
        }
        
        if (i % settings.batchSize === 0) {
            utils.saveProgress(progress);
        }
        
        await utils.delay(settings.delayMs);
    }
    
    utils.saveProgress(progress);
    console.log(`== Completed! ✅: ${completed.size}, ❌: ${progress.failed.length} ==`);
}

main().catch(console.error);
