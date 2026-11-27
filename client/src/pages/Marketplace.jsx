import { useEffect, useState } from "react";
import { Search, ArrowRight, Leaf, HeartHandshake, Recycle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import ItemCard from "../components/ItemCard";

export default function Marketplace() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [type, setType] = useState("All");
  const [error, setError] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  const load = async () => {
    try {
      const { data } = await api.get("/items", { params: { search, category, type } });
      setItems(data); setError("");
    } catch (err) { setError(err.response?.data?.message || "Unable to load listings. Check that the server is running."); }
  };
  useEffect(() => { load(); }, [search, category, type]);

  const action = (item) => {
    if (!user) return navigate("/login");
    navigate(`/item/${item._id}`);
  };

  return <div className="market-page">
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow light">PRE-LOVED. RE-LOVED.</span><h1>Make fashion<br/><em>go further.</em></h1><p>Discover pieces with a past and give them a future. Buy, rent or pass on styles you love.</p><div className="hero-actions"><a href="#shop" className="btn btn-cream">Explore the collection <ArrowRight size={17}/></a><span className="hero-caption"><Leaf size={15}/> Better choices, one outfit at a time</span></div></div>
      <div className="hero-photo"><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200" alt="Friends browsing clothes"/><div className="hero-sticker">STYLE<br/>CIRCLES<br/>BACK <span>↗</span></div></div>
    </section>
    <section className="values-strip"><div><Recycle/><span><b>Reuse with purpose</b><small>Extend the life of every piece</small></span></div><div><HeartHandshake/><span><b>Share good finds</b><small>Pass your style forward</small></span></div><div><Leaf/><span><b>Choose consciously</b><small>A lighter fashion footprint</small></span></div></section>
    <section className="collection section-wrap" id="shop">
      <div className="section-heading"><div><span className="eyebrow">THE COMMUNITY CLOSET</span><h2>Find your next <em>favourite.</em></h2></div><p>Unique finds, new stories.<br/>All in one circular closet.</p></div>
      <div className="filter-row"><div className="search-box"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search clothes, categories..."/></div>
        <select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option><option>Women</option><option>Men</option><option>Kids</option><option>Accessories</option><option>Footwear</option><option>Other</option></select>
        <select value={type} onChange={e=>setType(e.target.value)}><option>All</option><option>Buy</option><option>Rent</option><option>Donate</option></select>
      </div>
      {error && <div className="error-box">{error}</div>}
      {items.length ? <div className="product-grid">{items.map(item=><ItemCard key={item._id} item={item} onAction={action}/>)}</div> :
        <div className="empty-state"><div className="empty-icon">♧</div><h3>No pieces found just yet</h3><p>Try another filter, or be the first to add something to the community closet.</p>{user && <button className="btn btn-dark" onClick={()=>navigate("/my-listings")}>Add a listing <ArrowRight size={16}/></button>}</div>}
    </section>
    <section className="join-banner"><div><span className="eyebrow light">YOUR CLOSET, YOUR IMPACT</span><h2>Have something<br/>good to pass on?</h2><p>Give your pieces another chapter. List them in minutes.</p></div><button className="btn btn-cream" onClick={()=>navigate(user?"/my-listings":"/register")}>List an item <ArrowRight size={17}/></button></section>
  </div>;
}
