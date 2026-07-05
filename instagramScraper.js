const { chromium } = require('playwright');

async function scrapeInstagram(username) {
  const browser = await chromium.launch({ headless: true }); // keep false for debugging
  const context = await browser.newContext();

  const page = await context.newPage();

  let profileData = null;

  //Intercept network responses
  page.on('response', async (response) => {
    const url = response.url();

    // Instagram GraphQL / API responses
    if (url.includes("/api/v1/users/web_profile_info/")) {
      try {
        const json = await response.json();
        profileData = json.data.user;
      } catch (err) {}
    }
  });

  await page.goto(`https://www.instagram.com/${username}/`, {
    waitUntil: 'networkidle'
  });

  await page.waitForTimeout(5000);

  await browser.close();

  if (!profileData) {
    console.log("❌ Could not extract data");
    return null;
  }

  // =========================
  // EXTRACT CLEAN DATA
  // =========================

  const posts = profileData.edge_owner_to_timeline_media.edges;

  const extractedPosts = posts.map(post => {
    const node = post.node;

    // 🔥 Handle multiple images (carousel)
    let images = [];

    if (node.edge_sidecar_to_children) {
      images = node.edge_sidecar_to_children.edges.map(e => e.node.display_url);
    } else {
      images = [node.display_url];
    }

    return {
      id: node.id,
      caption: node.edge_media_to_caption.edges[0]?.node.text || null,
      images,
      likes: node.edge_liked_by?.count,
      comments: node.edge_media_to_comment?.count
    };
  });

  return {
    username: profileData.username,
    fullName: profileData.full_name,
    bio: profileData.biography,
    followers: profileData.edge_followed_by.count,
    following: profileData.edge_follow.count,
    postsCount: profileData.edge_owner_to_timeline_media.count,
    profilePic: profileData.profile_pic_url_hd,
    posts: extractedPosts
  };
}

module.exports = scrapeInstagram;