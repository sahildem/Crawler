function analyzeReviews(data) {
  const reviews = data.reviews;

  let positive = 0;
  let negative = 0;

  const positiveWords = [
    "good","great","amazing","nice","love","excellent",
    "friendly","fast","perfect","awesome"
  ];

  const negativeWords = [
    "bad","worst","slow","dirty","rude","poor",
    "crowded","expensive","late","disappointing"
  ];

  reviews.forEach(r => {
    const text = r.text.toLowerCase();

    if (positiveWords.some(w => text.includes(w))) positive++;
    if (negativeWords.some(w => text.includes(w))) negative++;
  });

  let verdict = "Average";

  if (data.overallRating >= 4 && positive > negative) {
    verdict = "Worth Visiting";
  } else if (data.overallRating < 3 || negative > positive) {
    verdict = "Not Recommended";
  }

  return {
    rating: data.overallRating,
    totalReviews: reviews.length,
    positive,
    negative,
    verdict
  };
}

module.exports = analyzeReviews;