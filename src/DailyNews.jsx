import React, { useEffect, useState } from 'react';

const DailyNews = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        // প্রথম আলো-এর RSS Feed (rss2json এর মাধ্যমে JSON আকারে)
        const rssUrl = encodeURIComponent('https://www.prothomalo.com/feed/');
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`;

        const response = await fetch(apiUrl);
        const data = await response.json();

        if (data.status === 'ok') {
          setNews(data.items.slice(0, 10)); // সর্বশেষ ১০টি খবর দেখাবে
        } else {
          setError('খবর লোড করা সম্ভব হয়নি।');
        }
      } catch (err) {
        setError('ইন্টারনেট বা সার্ভার সমস্যায় খবর আনা যাচ্ছে না।');
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-400">
        আজকের বাংলাদেশের খবর লোড হচ্ছে...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-6 text-white border-b border-gray-700 pb-2">
        আজকের বাংলাদেশ — সর্বশেষ সংবাদ
      </h2>

      <div className="grid gap-4 md:grid-cols-2">
        {news.map((item, index) => (
          <a
            key={index}
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-green-500 transition duration-200"
          >
            {item.thumbnail && (
              <img
                src={item.thumbnail}
                alt={item.title}
                className="w-full h-44 object-cover"
              />
            )}
            <div className="p-4">
              <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2">
                {item.title}
              </h3>
              <p className="text-xs text-gray-400">
                {new Date(item.pubDate).toLocaleString('bn-BD', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export default DailyNews;
