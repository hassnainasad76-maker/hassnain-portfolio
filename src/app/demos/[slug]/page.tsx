
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

type DemoItem = {
  name: string;
  detail: string;
  tag: string;
};

type DemoConfig = {
  title: string;
  subtitle: string;
  category: string;
  action: string;
  addLabel: string;
  placeholder: string;
  stats: [string, string][];
  items: DemoItem[];
  mode?: 'tasks' | 'weather';
};

const DEMOS: Record<string, DemoConfig> = {
  'hotel-reservation-website': {
    title: 'StayEase Hotels',
    subtitle: 'Find your perfect stay. Explore rooms and make a sample reservation.',
    category: 'HOTEL BOOKING',
    action: 'Reserve Room',
    addLabel: 'booking note',
    placeholder: 'Add a booking note...',
    stats: [['Available Hotels', '24'], ['Destinations', '12'], ['Guest Rating', '4.9/5']],
    items: [
      { name: 'Grand Palace Hotel', detail: 'Lahore Â· Deluxe Room Â· Breakfast included', tag: 'PKR 18,000 / night' },
      { name: 'Sea View Resort', detail: 'Karachi Â· Ocean View Â· Swimming pool', tag: 'PKR 22,000 / night' },
      { name: 'Mountain Escape', detail: 'Murree Â· Mountain Suite Â· Free Wi-Fi', tag: 'PKR 15,000 / night' },
    ],
  },
  'modern-e-commerce-store': {
    title: 'Nova Commerce',
    subtitle: 'Discover trending products and add your favourites to the cart.',
    category: 'ONLINE SHOPPING',
    action: 'Add to Cart',
    addLabel: 'product',
    placeholder: 'Add a sample product...',
    stats: [['Products', '1,240'], ['Categories', '18'], ['Customer Rating', '4.8/5']],
    items: [
      { name: 'Wireless Headphones', detail: 'Premium sound Â· Noise cancellation', tag: 'PKR 8,999' },
      { name: 'Smart Watch Pro', detail: 'Fitness tracking Â· AMOLED display', tag: 'PKR 12,500' },
      { name: 'Everyday Backpack', detail: 'Water resistant Â· 25L capacity', tag: 'PKR 4,200' },
    ],
  },
  'analytics-admin-dashboard': {
    title: 'Insight Analytics',
    subtitle: 'Explore business performance, activity and sample analytics.',
    category: 'ANALYTICS',
    action: 'View Report',
    addLabel: 'report',
    placeholder: 'Add a report...',
    stats: [['Revenue', 'PKR 845K'], ['Active Users', '12,480'], ['Conversion', '6.8%']],
    items: [
      { name: 'Revenue Overview', detail: 'Monthly revenue and growth trends', tag: '+18.4%' },
      { name: 'User Activity', detail: 'Visitors, sessions and engagement', tag: '12.4K users' },
      { name: 'Sales Performance', detail: 'Orders and conversion analysis', tag: '+9.2%' },
    ],
  },
  'live-weather-dashboard': {
    title: 'WeatherNow',
    subtitle: 'Search a city to view sample weather conditions and forecasts.',
    category: 'WEATHER',
    action: 'View Forecast',
    addLabel: 'city',
    placeholder: 'Search a city...',
    stats: [['Tracked Cities', '08'], ['Forecast', '7 Days'], ['Updates', 'Sample Data']],
    items: [
      { name: 'Lahore', detail: 'Sunny Â· Feels like 31Â°C Â· Humidity 42%', tag: '31Â°C' },
      { name: 'Islamabad', detail: 'Partly cloudy Â· Feels like 27Â°C Â· Humidity 48%', tag: '27Â°C' },
      { name: 'Karachi', detail: 'Clear sky Â· Feels like 33Â°C Â· Humidity 58%', tag: '33Â°C' },
    ],
    mode: 'weather',
  },
  'job-search-portal': {
    title: 'CareerConnect',
    subtitle: 'Explore opportunities and try the sample job application flow.',
    category: 'CAREER PORTAL',
    action: 'Apply Now',
    addLabel: 'job listing',
    placeholder: 'Add a sample job...',
    stats: [['Open Positions', '860'], ['Companies', '145'], ['New This Week', '42']],
    items: [
      { name: 'Frontend Developer', detail: 'Tech Solutions Â· Remote Â· Full time', tag: 'PKR 120Kâ€“180K' },
      { name: 'UI/UX Designer', detail: 'Creative Studio Â· Lahore Â· Full time', tag: 'PKR 90Kâ€“140K' },
      { name: 'Data Analyst', detail: 'Digital Group Â· Hybrid Â· Full time', tag: 'PKR 100Kâ€“160K' },
    ],
  },
  'inventory-management-system': {
    title: 'StockPilot',
    subtitle: 'Manage products, stock levels and inventory records.',
    category: 'INVENTORY',
    action: 'Update Stock',
    addLabel: 'product',
    placeholder: 'Add a product...',
    stats: [['Total Products', '1,820'], ['Low Stock', '14'], ['Warehouses', '03']],
    items: [
      { name: 'Wireless Mouse', detail: 'SKU WM-102 Â· Electronics', tag: 'Stock: 84' },
      { name: 'Office Chair', detail: 'SKU OC-220 Â· Furniture', tag: 'Stock: 12' },
      { name: 'USB-C Cable', detail: 'SKU UC-310 Â· Accessories', tag: 'Stock: 06' },
    ],
  },
  'customer-relationship-manager': {
    title: 'Connect CRM',
    subtitle: 'Organize leads, manage customers and track sales activity.',
    category: 'CUSTOMER MANAGEMENT',
    action: 'View Customer',
    addLabel: 'customer',
    placeholder: 'Add a customer...',
    stats: [['Total Contacts', '2,480'], ['Active Leads', '186'], ['Deals Won', '74']],
    items: [
      { name: 'Ahmed Traders', detail: 'New lead Â· Retail Â· Follow-up pending', tag: 'New Lead' },
      { name: 'Bright Solutions', detail: 'Qualified Â· Technology Â· Proposal sent', tag: 'Qualified' },
      { name: 'City Mart', detail: 'Existing customer Â· Wholesale', tag: 'Customer' },
    ],
  },
  'fruit-mandi-khata': {
    title: 'Fruit Mandi Khata',
    subtitle: 'Simple digital khata for customer, supplier and other transactions.',
    category: 'ACCOUNT MANAGEMENT',
    action: 'Add Transaction',
    addLabel: 'transaction',
    placeholder: 'Enter transaction details...',
    stats: [['Customer Balance', 'PKR 85,000'], ['Supplier Balance', 'PKR 42,000'], ['Other Balance', 'PKR 12,500']],
    items: [
      { name: 'Customer: Ali Traders', detail: 'Date: 11 Dec Â· Fruit sale Â· Payment pending', tag: 'PKR 25,000' },
      { name: 'Supplier: Fresh Farms', detail: 'Date: 10 Dec Â· 40 cartons Â· Payment recorded', tag: 'PKR 18,000' },
      { name: 'Other: Transport', detail: 'Date: 09 Dec Â· Vehicle expense', tag: 'PKR 4,500' },
    ],
  },
  'online-learning-platform': {
    title: 'LearnSphere',
    subtitle: 'Explore courses, track learning and try course enrollment.',
    category: 'ONLINE EDUCATION',
    action: 'Enroll Now',
    addLabel: 'course',
    placeholder: 'Add a course...',
    stats: [['Courses', '320'], ['Students', '18.5K'], ['Instructors', '64']],
    items: [
      { name: 'Complete Web Development', detail: 'By Sarah Khan Â· 24 lessons', tag: 'Beginner' },
      { name: 'UI/UX Design Masterclass', detail: 'By Alex Morgan Â· 18 lessons', tag: 'Intermediate' },
      { name: 'Python for Data Analysis', detail: 'By David Lee Â· 32 lessons', tag: 'Advanced' },
    ],
  },
  'expense-and-budget-tracker': {
    title: 'PennyWise',
    subtitle: 'Track spending, set budgets and understand your finances.',
    category: 'PERSONAL FINANCE',
    action: 'View Details',
    addLabel: 'expense',
    placeholder: 'Add an expense...',
    stats: [['Monthly Budget', 'PKR 100K'], ['Spent', 'PKR 62K'], ['Remaining', 'PKR 38K']],
    items: [
      { name: 'Groceries', detail: 'Today Â· Food and household', tag: 'PKR 8,500' },
      { name: 'Transport', detail: 'Yesterday Â· Travel expenses', tag: 'PKR 3,200' },
      { name: 'Internet Bill', detail: '10 Dec Â· Utilities', tag: 'PKR 4,000' },
    ],
  },
  'fitness-activity-tracker': {
    title: 'FitTrack',
    subtitle: 'Monitor daily activity, workouts and personal fitness goals.',
    category: 'FITNESS',
    action: 'Log Workout',
    addLabel: 'workout',
    placeholder: 'Add a workout...',
    stats: [['Daily Steps', '8,420'], ['Calories Burned', '420 kcal'], ['Active Minutes', '54']],
    items: [
      { name: 'Morning Walk', detail: '32 minutes Â· Outdoor', tag: '3.2 km' },
      { name: 'Strength Training', detail: '45 minutes Â· Upper body', tag: 'Workout' },
      { name: 'Cycling', detail: '20 minutes Â· Cardio', tag: '4.5 km' },
    ],
  },
  'food-delivery-app-ui': {
    title: 'QuickBite',
    subtitle: 'Browse delicious meals and add your favourites to the order.',
    category: 'FOOD DELIVERY',
    action: 'Add to Order',
    addLabel: 'menu item',
    placeholder: 'Add a menu item...',
    stats: [['Restaurants', '120'], ['Popular Meals', '48'], ['Delivery', '25â€“40 min']],
    items: [
      { name: 'Classic Beef Burger', detail: 'Juicy beef patty Â· Cheese Â· Special sauce', tag: 'PKR 850' },
      { name: 'Chicken Alfredo Pasta', detail: 'Creamy sauce Â· Parmesan Â· Herbs', tag: 'PKR 1,150' },
      { name: 'Loaded Fries', detail: 'Cheese Â· JalapeÃ±os Â· House sauce', tag: 'PKR 550' },
    ],
  },
  'restaurant-website-and-menu': {
    title: 'The Urban Table',
    subtitle: 'Explore the restaurant menu and create a sample food order.',
    category: 'RESTAURANT',
    action: 'Order Item',
    addLabel: 'menu item',
    placeholder: 'Add a menu item...',
    stats: [['Menu Items', '42'], ['Customer Rating', '4.8/5'], ['Opening Hours', '12 PM â€“ 11 PM']],
    items: [
      { name: 'Signature Steak', detail: 'Grilled steak Â· Seasonal vegetables', tag: 'PKR 2,800' },
      { name: 'Margherita Pizza', detail: 'Fresh mozzarella Â· Basil Â· Tomato', tag: 'PKR 1,400' },
      { name: 'Chocolate Lava Cake', detail: 'Warm chocolate Â· Vanilla ice cream', tag: 'PKR 650' },
    ],
  },
  'school-management-portal': {
    title: 'CampusFlow',
    subtitle: 'Manage students, attendance and school administration.',
    category: 'SCHOOL MANAGEMENT',
    action: 'View Student',
    addLabel: 'student',
    placeholder: 'Add a student...',
    stats: [['Students', '1,240'], ['Teachers', '68'], ['Attendance Today', '94%']],
    items: [
      { name: 'Class 8 - Section A', detail: '32 students Â· Science group', tag: 'Active' },
      { name: 'Class 9 - Section B', detail: '28 students Â· Computer group', tag: 'Active' },
      { name: 'Class 10 - Section A', detail: '30 students Â· Examination group', tag: 'Active' },
    ],
  },
  'customer-support-chat-ui': {
    title: 'HelpDesk Live',
    subtitle: 'Try a sample customer support conversation interface.',
    category: 'CUSTOMER SUPPORT',
    action: 'Open Conversation',
    addLabel: 'conversation',
    placeholder: 'Add a conversation...',
    stats: [['Open Tickets', '24'], ['Resolved Today', '86'], ['Response Time', '2 min']],
    items: [
      { name: 'Order delivery question', detail: 'Customer: Sarah Â· Last reply 5 min ago', tag: 'Open' },
      { name: 'Payment assistance', detail: 'Customer: Michael Â· Last reply 12 min ago', tag: 'Pending' },
      { name: 'Account access issue', detail: 'Customer: Emma Â· Last reply 20 min ago', tag: 'Open' },
    ],
  },
  'hassnain-asad-portfolio': {
    title: 'Hassnain Asad',
    subtitle: 'Explore a developer portfolio, featured work and contact information.',
    category: 'PERSONAL PORTFOLIO',
    action: 'View Project',
    addLabel: 'project',
    placeholder: 'Add a project...',
    stats: [['Projects', '20+'], ['Technologies', '12+'], ['Focus', 'Web Development']],
    items: [
      { name: 'Web Application Development', detail: 'Modern responsive applications', tag: 'Development' },
      { name: 'UI Design & Experience', detail: 'Clean and user-friendly interfaces', tag: 'Design' },
      { name: 'Database Integration', detail: 'Data-driven application workflows', tag: 'Backend' },
    ],
  },
  'task-management-workspace': {
    title: 'TaskFlow Workspace',
    subtitle: 'Organize tasks, track progress and complete your daily work.',
    category: 'PRODUCTIVITY',
    action: 'Mark Complete',
    addLabel: 'task',
    placeholder: 'Add a new task...',
    stats: [['My Tasks', '18'], ['In Progress', '06'], ['Completed', '12']],
    items: [
      { name: 'Design homepage layout', detail: 'Website redesign Â· High priority', tag: 'In Progress' },
      { name: 'Review project requirements', detail: 'Client project Â· Medium priority', tag: 'To Do' },
      { name: 'Prepare weekly report', detail: 'Team operations Â· Low priority', tag: 'To Do' },
    ],
    mode: 'tasks',
  },
  'travel-booking-experience': {
    title: 'Wanderly Travel',
    subtitle: 'Discover destinations and plan a sample travel experience.',
    category: 'TRAVEL',
    action: 'Plan Trip',
    addLabel: 'destination',
    placeholder: 'Add a destination...',
    stats: [['Destinations', '80+'], ['Travel Packages', '120'], ['Support', '24/7']],
    items: [
      { name: 'Hunza Valley', detail: '5 days Â· Mountains Â· Guided tour', tag: 'From PKR 45K' },
      { name: 'Skardu Adventure', detail: '6 days Â· Lakes Â· Scenic tour', tag: 'From PKR 58K' },
      { name: 'Istanbul Escape', detail: '7 days Â· City and culture', tag: 'From PKR 180K' },
    ],
  },
  'personal-blog-and-articles': {
    title: 'The Daily Journal',
    subtitle: 'Discover articles, stories and ideas from different topics.',
    category: 'BLOG & ARTICLES',
    action: 'Read Article',
    addLabel: 'article',
    placeholder: 'Add an article...',
    stats: [['Articles', '120'], ['Readers', '24K'], ['Topics', '08']],
    items: [
      { name: 'Building Better Daily Habits', detail: 'Lifestyle Â· 6 min read', tag: 'Featured' },
      { name: 'The Future of Technology', detail: 'Technology Â· 8 min read', tag: 'Popular' },
      { name: 'A Guide to Creative Thinking', detail: 'Ideas Â· 5 min read', tag: 'New' },
    ],
  },
  'real-estate-listings': {
    title: 'PropertyNest',
    subtitle: 'Explore properties, compare listings and save your favourites.',
    category: 'REAL ESTATE',
    action: 'Save Property',
    addLabel: 'property',
    placeholder: 'Add a property...',
    stats: [['Active Listings', '2,450'], ['Cities', '18'], ['Verified Agents', '320']],
    items: [
      { name: 'Modern Family House', detail: 'DHA Lahore Â· 5 bedrooms Â· 10 marla', tag: 'PKR 4.8 Crore' },
      { name: 'City View Apartment', detail: 'Islamabad Â· 2 bedrooms Â· 1,200 sq ft', tag: 'PKR 2.1 Crore' },
      { name: 'Commercial Plot', detail: 'Bahria Town Â· 8 marla Â· Main boulevard', tag: 'PKR 1.6 Crore' },
    ],
  },
};


const DEMO_PHOTOS: Record<string, string> = {
  'hotel-reservation-website': 'photo-1611892440504-42a792e24d32',
  'modern-e-commerce-store': 'photo-1523275335684-37898b6baf30',
  'analytics-admin-dashboard': 'photo-1460925895917-afdab827c52f',
  'live-weather-dashboard': 'photo-1534088568595-a066f410bcda',
  'job-search-portal': 'photo-1521737711867-e3b97375f902',
  'inventory-management-system': 'photo-1586528116311-ad8dd3c8310d',
  'customer-relationship-manager': 'photo-1556761175-b413da4baf72',
  'fruit-mandi-khata': 'photo-1542838132-92c53300491e',
  'online-learning-platform': 'photo-1509062522246-3755977927d7',
  'expense-and-budget-tracker': 'photo-1554224155-6726b3ff858f',
  'fitness-activity-tracker': 'photo-1517836357463-d25dfeac3438',
  'food-delivery-app-ui': 'photo-1504674900247-0877df9cc836',
  'restaurant-website-and-menu': 'photo-1517248135467-4c7edcad34c4',
  'school-management-portal': 'photo-1503676260728-1c00da094a0b',
  'customer-support-chat-ui': 'photo-1521737711867-e3b97375f902',
  'hassnain-asad-portfolio': 'photo-1498050108023-c5249f4df085',
  'task-management-workspace': 'photo-1484480974693-6e0a7f3c8c6b',
  'travel-booking-experience': 'photo-1464822759023-fed622ff2c3b',
  'personal-blog-and-articles': 'photo-1499750310107-5fef28a66643',
  'real-estate-listings': 'photo-1600596542815-ffad4c1539a9'
};

const demoPhotoUrl = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;

export default function DemoPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const config = DEMOS[slug];

  const [items, setItems] = useState<DemoItem[]>(() => DEMOS[slug]?.items ?? []);
  const [search, setSearch] = useState('');
  const [newItem, setNewItem] = useState('');
  const [notice, setNotice] = useState('');
  const [count, setCount] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [weatherCity, setWeatherCity] = useState('Lahore');

  useEffect(() => {
    setItems(config?.items ?? []);
    setSearch('');
    setNewItem('');
    setNotice('');
    setCount(0);
    setCompleted([]);
  }, [slug]);

  const filteredItems = useMemo(
    () =>
      items.filter((item) =>
        `${item.name} ${item.detail} ${item.tag}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [items, search]
  );

  if (!config) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080b09] px-5 text-white">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Demo Not Found</h1>
          <p className="mt-3 text-gray-400">This project demo is not available.</p>
          <Link href="/" className="mt-6 inline-block text-lime-400">
            Back to Portfolio
          </Link>
        </div>
      </main>
    );
  }

  function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = newItem.trim();
    if (!value) return;

    setItems((previous) => [
      { name: value, detail: 'Added during this demo session', tag: 'New' },
      ...previous,
    ]);
    setNewItem('');
    setNotice(`"${value}" added successfully.`);
  }

  function handleAction(item: DemoItem) {
    if (config.mode === 'tasks') {
      setCompleted((previous) =>
        previous.includes(item.name)
          ? previous.filter((name) => name !== item.name)
          : [...previous, item.name]
      );
      setNotice(`Task "${item.name}" updated.`);
      return;
    }

    setCount((previous) => previous + 1);
    setNotice(`${config.action}: "${item.name}" â€” sample action completed.`);
  }

  function handleWeatherSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (search.trim()) {
      setWeatherCity(search.trim());
      setNotice(`Showing sample forecast for ${search.trim()}.`);
    }
  }

  return (
    <main className="min-h-screen bg-[#080b09] text-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <nav className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-lg font-black tracking-tight">
            <span className="text-lime-400">H.</span> Portfolio
          </Link>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-lime-400/30 bg-lime-400/10 px-3 py-1 text-xs font-semibold text-lime-300">
              INTERACTIVE DEMO
            </span>
            <Link href="/" className="text-sm text-gray-400 hover:text-lime-300">
              â† Portfolio
            </Link>
          </div>
        </nav>

        <header className="mb-10 rounded-3xl border border-white/10 bg-gradient-to-br from-[#17251b] to-[#101713] p-7 sm:p-10">
          <p className="text-xs font-bold tracking-[0.25em] text-lime-400">
            {config.category}
          </p>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            {config.title}
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-gray-300">
            {config.subtitle}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <span className="rounded-xl bg-lime-400 px-4 py-2 text-sm font-bold text-black">
              Explore Demo
            </span>
            <span className="rounded-xl border border-white/15 px-4 py-2 text-sm text-gray-300">
              Sample Data
            </span>
          </div>
        </header>

        <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {config.stats.map(([label, value], index) => (
            <div
              key={label}
              className="rounded-2xl border border-white/10 bg-[#101713] p-5"
            >
              <p className="text-sm text-gray-400">{label}</p>
              <p className="mt-3 text-2xl font-bold text-white">
                {value}
                {index === 0 && count > 0 ? ` (+${count})` : ''}
              </p>
            </div>
          ))}
        </section>

        <section className="mb-8 rounded-2xl border border-white/10 bg-[#101713] p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Workspace</h2>
              <p className="mt-1 text-sm text-gray-400">
                Search and interact with the sample records below.
              </p>
            </div>
            <span className="text-sm text-gray-400">
              {filteredItems.length} records
            </span>
          </div>

          {config.mode === 'weather' ? (
            <form onSubmit={handleWeatherSearch} className="flex flex-col gap-3 sm:flex-row">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Enter a city name..."
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#080b09] px-4 py-3 text-white outline-none focus:border-lime-400"
              />
              <button
                type="submit"
                className="rounded-xl bg-lime-400 px-6 py-3 font-bold text-black hover:bg-lime-300"
              >
                Check Weather
              </button>
            </form>
          ) : (
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search records..."
              className="w-full rounded-xl border border-white/10 bg-[#080b09] px-4 py-3 text-white outline-none focus:border-lime-400"
            />
          )}

          {config.mode === 'weather' && (
            <div className="mt-5 rounded-2xl border border-lime-400/20 bg-lime-400/5 p-5">
              <p className="text-sm text-gray-400">Sample weather for</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold">{weatherCity}</h3>
                  <p className="mt-1 text-gray-300">Partly cloudy Â· Sample forecast</p>
                </div>
                <p className="text-4xl font-black text-lime-300">28Â°C</p>
              </div>
              <p className="mt-3 text-xs text-gray-500">
                Demonstration data only. Connect a weather API for live conditions.
              </p>
            </div>
          )}

          <form onSubmit={handleAdd} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <input
              value={newItem}
              onChange={(event) => setNewItem(event.target.value)}
              placeholder={config.placeholder}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#080b09] px-4 py-3 text-white outline-none focus:border-lime-400"
            />
            <button
              type="submit"
              className="rounded-xl border border-lime-400/40 px-6 py-3 font-semibold text-lime-300 hover:bg-lime-400/10"
            >
              + Add {config.addLabel}
            </button>
          </form>

          {notice && (
            <p className="mt-4 rounded-xl border border-lime-400/20 bg-lime-400/10 px-4 py-3 text-sm text-lime-300">
              {notice}
            </p>
          )}
        </section>

        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">Explore {config.title}</h2>
            <span className="text-xs text-gray-500">Click an item to interact</span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#101713] p-10 text-center text-gray-400">
              No matching records found.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((item, index) => {
                const isCompleted = completed.includes(item.name);

                return (
                  <article
                    key={`${item.name}-${index}`}
                    className="rounded-2xl border border-white/10 bg-[#101713] p-5 transition hover:-translate-y-1 hover:border-lime-400/40"
                  >
                    <img
                      src={demoPhotoUrl(DEMO_PHOTOS[slug] || 'photo-1498050108023-c5249f4df085')}
                      alt={item.name}
                      className="mb-5 h-48 w-full rounded-xl object-cover"
                      loading="lazy"
                    />

                    <div className="mb-5 flex items-start justify-between gap-3">
                      <div className="flex size-11 items-center justify-center rounded-xl bg-lime-400/10 text-xl text-lime-300">
                        {String(index + 1).padStart(2, '0')}
                      </div>
                      <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-lime-300">
                        {isCompleted ? 'Completed' : item.tag}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold">{item.name}</h3>
                    <p className="mt-2 min-h-12 text-sm leading-6 text-gray-400">
                      {item.detail}
                    </p>

                    <button
                      onClick={() => handleAction(item)}
                      className={`mt-5 w-full rounded-xl px-4 py-3 text-sm font-bold transition ${
                        isCompleted
                          ? 'border border-lime-400/30 text-lime-300 hover:bg-lime-400/10'
                          : 'bg-lime-400 text-black hover:bg-lime-300'
                      }`}
                    >
                      {config.mode === 'tasks' && isCompleted
                        ? 'Undo Complete'
                        : config.action}
                      {' â†’'}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="mt-12 border-t border-white/10 py-7 text-center text-sm text-gray-500">
          <p>{config.title} Â· Interactive portfolio demonstration</p>
          <p className="mt-2">
            Sample data is stored only in this browser session.
          </p>
          <Link href="/" className="mt-4 inline-block text-lime-400 hover:underline">
            Return to Hassnain Asad Portfolio
          </Link>
        </footer>
      </div>
    </main>
  );
}

