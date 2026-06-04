const { AIRecommendation } = require('../models/Analytics');
const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');

// POST /api/ai/recommend — Get AI dish recommendations
exports.getRecommendations = async (req, res) => {
  try {
    const { restaurantId, preferences = {}, sessionId } = req.body;
    const { dietary = [], allergies = [], mood, budget } = preferences;

    // Build query based on preferences
    const query = { restaurant: restaurantId, isAvailable: true };
    if (dietary.length > 0) query.dietaryTags = { $in: dietary };
    if (allergies.length > 0) query.allergens = { $nin: allergies };
    if (budget) query.price = { $lte: budget };

    let items = await MenuItem.find(query).limit(20);
    if (items.length === 0) {
      // Fallback: get any available items
      items = await MenuItem.find({ restaurant: restaurantId, isAvailable: true }).limit(20);
    }

    // Score items by popularity + relevance
    const scored = items.map((item) => {
      let score = item.orderCount * 2 + item.viewCount;
      if (item.isFeatured) score += 50;
      if (dietary.some((d) => item.dietaryTags.includes(d))) score += 30;
      return { item, score };
    });
    scored.sort((a, b) => b.score - a.score);
    const recommended = scored.slice(0, 5).map((s) => s.item);

    // Generate AI reasoning (mock - replace with OpenAI call when key available)
    const moodMessages = {
      hungry: 'You seem hungry! Here are our heartiest, most filling dishes.',
      light: 'For a lighter meal, we\'ve picked some of our healthiest options.',
      adventurous: 'Feeling adventurous? Try these bold and unique flavors!',
      comfort: 'Nothing beats comfort food! These crowd favorites are sure to satisfy.',
    };
    const reasoning = moodMessages[mood] || 'Based on your preferences, here are our top picks for you today.';

    // Save recommendation
    if (sessionId) {
      await AIRecommendation.create({
        restaurant: restaurantId,
        sessionId,
        preferences,
        recommendedItems: recommended.map((i) => i._id),
        reasoning,
      });
    }

    res.status(200).json({
      success: true,
      recommendations: recommended,
      reasoning,
      sessionId: sessionId || Date.now().toString(),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/ai/chat — Virtual waiter chat
exports.virtualWaiterChat = async (req, res) => {
  try {
    const { message, restaurantId, sessionId, history = [] } = req.body;

    // Fetch restaurant menu for context
    const items = await MenuItem.find({ restaurant: restaurantId, isAvailable: true })
      .select('name price dietaryTags allergens calories description')
      .limit(30);

    const menuContext = items.map((i) => `${i.name} ($${i.price}) - ${i.dietaryTags.join(', ')}`).join('\n');

    // Mock AI response (replace with OpenAI call when key is set)
    const lowerMsg = message.toLowerCase();
    let response;

    if (lowerMsg.includes('vegan') || lowerMsg.includes('vegetarian')) {
      const veganItems = items.filter((i) => i.dietaryTags.includes('vegan') || i.dietaryTags.includes('vegetarian'));
      response = veganItems.length > 0
        ? `We have ${veganItems.length} vegan/vegetarian options! Our top picks are: ${veganItems.slice(0, 3).map((i) => i.name).join(', ')}. Would you like more details on any of these?`
        : "I'm checking our menu for plant-based options. Let me know your other preferences!";
    } else if (lowerMsg.includes('halal')) {
      const halalItems = items.filter((i) => i.dietaryTags.includes('halal'));
      response = halalItems.length > 0
        ? `Great news! We have ${halalItems.length} halal-certified items. I'd recommend trying: ${halalItems.slice(0, 3).map((i) => i.name).join(', ')}.`
        : "I'll check our halal options. We take dietary requirements very seriously!";
    } else if (lowerMsg.includes('recommend') || lowerMsg.includes('suggest') || lowerMsg.includes('what should')) {
      const popular = items.sort((a, b) => (b.orderCount || 0) - (a.orderCount || 0)).slice(0, 3);
      response = `Our most popular dishes are: ${popular.map((i) => `${i.name} ($${i.price})`).join(', ')}. These are customer favorites! Would you like to know more about any of them?`;
    } else if (lowerMsg.includes('gluten')) {
      const gfItems = items.filter((i) => i.dietaryTags.includes('gluten-free'));
      response = gfItems.length > 0
        ? `We have ${gfItems.length} gluten-free options available! Top picks: ${gfItems.slice(0, 3).map((i) => i.name).join(', ')}.`
        : "I can check our gluten-free options for you. We always prioritize your health needs!";
    } else if (lowerMsg.includes('cheap') || lowerMsg.includes('budget') || lowerMsg.includes('affordable')) {
      const affordable = items.sort((a, b) => a.price - b.price).slice(0, 3);
      response = `Our most affordable options are: ${affordable.map((i) => `${i.name} ($${i.price})`).join(', ')}. Great taste at great value!`;
    } else if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
      response = `Hello! Welcome! 👋 I'm your AI waiter. I can help you find the perfect dish based on your dietary preferences, allergies, or mood. What are you in the mood for today?`;
    } else {
      response = `Thanks for your question! Our menu features ${items.length} delicious items. Can you tell me more about your preferences? For example, are you looking for vegan, halal, or gluten-free options? Or do you have a budget in mind?`;
    }

    res.status(200).json({
      success: true,
      response,
      sessionId: sessionId || Date.now().toString(),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
