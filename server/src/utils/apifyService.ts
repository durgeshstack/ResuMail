// npm install apify-client
import { ApifyClient } from 'apify-client';
import env from '../config/env.js';

const client = new ApifyClient({ token: env.APIFY_API_TOKEN });

export async function fetchLinkedInJobs(profileUrl: string) {
  try {
    
    const run = await client.actor("bebity/linkedin-jobs-scraper").call({
      // Pass the parameters that this specific actor expects
     profileUrls: [profileUrl],
     title: "Backend Engineer",
     location: "Jaipur India",
     limit:5,
      maxJobs: 5, // Keep it low for initial testing to save credits
    });

    // Fetch the scraped job items from the dataset
    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    return items; 
    
  } catch (error: any) {
    console.error("Apify Execution Error:", error.message);
    throw error;
  }
}

export async function fetchPost(role: string, location: string = "Jaipur") {
  try {
    // Construct a highly targeted Boolean search query for LinkedIn posts
    // Example output: '"we are hiring" AND "Backend Engineer" AND "Jaipur"'
    const structuredQuery = `"we are hiring" AND "${role}"`;

    const run = await client.actor("harvestapi/linkedin-post-search").call({
      // 1. Required text query field
      searchQueries: [structuredQuery],
      
      // 2. Date filtering option: '24h' limits the collection window to today only
      // Options supported: '1h', '24h', 'week', 'month'
      postedLimit: 'month',
      
      // 3. Sort by date to get the freshest posts first
      sortBy: 'date',
      
      // 4. Maximum posts to pull per run
      maxPosts: 5,
      
      // Optional optimization flags to speed up execution time and keep billing costs low
      scrapeReactions: false,
      scrapeComments: false
    });

    // Fetch the scraped job posts from the dataset
    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    return items; 
    
  } catch (error: any) {
    console.error("Apify Post Search Execution Error:", error.message);
    throw error;
  }
}