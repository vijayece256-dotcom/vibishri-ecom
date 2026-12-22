import React from 'react';
import './Mainblog.css';

import Navbarblog from './Navbarblog';
import SubscribeSection from '../product/SubscribeSection';
import Footer from '../footer/Footer';

const Mainblog = () => {
    return (
        <div className="mainblog-container">
            <Navbarblog />

            <div className="mainblog-content">
                {/* Hero Section */}
                <div className="hero-section">
                    <div className="hero-left">
                        <h1 className="hero-title">
                            FRESH &<br />DELICIOUS<br />FOOD FOR<br />EVERY TASTE
                        </h1>
                        <div className="hero-actions">
                            <button className="btn-pill btn-dark">Follow on IG</button>
                            <button className="btn-pill btn-light">Your Wishlist</button>
                            <button className="btn-icon">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                            </button>
                        </div>
                    </div>
                    <div className="hero-right">
                        <div className="hero-red-card">
                            <div className="hero-plate plate-1" style={{ backgroundImage: "url('https://iili.io/KtddCIs.md.jpg')" }}></div>
                            {/* <div className="hero-plate plate-2" style={{backgroundImage: "url('https://iili.io/Ktdd9Lv.md.jpg')"}}></div>
                            <div className="hero-plate plate-3" style={{backgroundImage: "url('https://iili.io/KtddT42.md.jpg')"}}></div> */}
                            <div className="hero-badge">
                                <span style={{ color: '#c54a3a' }}>●</span> Shped <span style={{ opacity: 0.5 }}>dEterioso</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Horizontal Banner Sequence */}
                <div className="banner-wrapper">
                    <div className="banner-item">
                        <img src="https://iili.io/KtddT42.md.jpg" alt="icon" />
                        <div>
                            <h4>Spicy Masala</h4>
                            <p>Authentic taste</p>
                        </div>
                    </div>
                    <div className="banner-item">
                        <img src="https://iili.io/Ktddd1p.md.png" alt="icon" />
                        <div>
                            <h4>Golden Curry</h4>
                            <p>Rich & Creamy</p>
                        </div>
                    </div>
                    <div className="banner-item">
                        <img src="https://iili.io/KtddK7t.md.png" alt="icon" />
                        <div>
                            <h4>Coastal Prawns</h4>
                            <p>Fresh catch</p>
                        </div>
                    </div>
                    <div className="banner-item">
                        <img src="https://iili.io/KtddJBR.md.png" alt="icon" />
                        <div>
                            <h4>Vibishri Specials</h4>
                            <p>Chef's pick</p>
                        </div>
                    </div>
                </div>

                {/* Bento Grid */}
                <div className="bento-row">
                    {/* Left Column (Main Dish + Red Gradient Text) */}
                    <div className="bento-col bento-col-main">
                        <div className="card card-main-dish">
                            <img src="https://iili.io/KtddJBR.md.png" alt="Featured dish" />
                        </div>
                        <div className="card card-red-gradient">
                            <div style={{ flex: 1 }}>
                                <h3>Deotc Fecaly</h3>
                                <p>Delicious grading taste</p>
                                <button className="red-btn">View</button>
                            </div>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ opacity: 0.8 }}>Misione</h3>
                                <h3 style={{ opacity: 0.8, marginBottom: '10px' }}>Faiqr Royarav</h3>
                                <p>Special masala powders crafted intricately matching generations of authentic taste.</p>
                            </div>
                        </div>
                    </div>

                    {/* Middle Column (Vertical Img + Dark Box) */}
                    <div className="bento-col bento-col-side">
                        <div className="card card-vertical-img">
                            <img src="https://iili.io/KtddK7t.md.png" alt="Sides" />
                        </div>
                        <div className="card card-dark-text">
                            <h3>Finct rong<br />aaine fonce</h3>
                            <p>Spicing up your life one meal at a time. Rich textures.</p>
                            <button className="red-btn">View</button>
                        </div>
                    </div>

                    {/* Right Column (Yellow Box + Vertical Img) */}
                    <div className="bento-col bento-col-side">
                        <div className="card card-yellow">
                            <h3>Petina doce<br />eopoentlos</h3>
                            <p>Enjoy the perfect blend of spices crafted for every dish</p>
                            <button className="black-btn">Check ingredients</button>
                        </div>
                        <div className="card card-vertical-img-2">
                            <img src="https://iili.io/Ktdd9Lv.md.jpg" alt="Rich curry plate" />
                        </div>
                    </div>
                </div>

                {/* Middle Text Row */}
                <div className="middle-row">
                    <div className="middle-images">
                        <div className="card card-small-square">
                            <img src="https://iili.io/KtdJrzb.jpg" alt="Spices bowl" />
                        </div>
                        <div className="card-mini-credit">
                            <div>
                                <h4 style={{ color: '#ee6352' }}>Fesailio:</h4>
                                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between' }}>
                                    <p>Menu</p>
                                    <p style={{ color: '#f6b553' }}>25 910</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#444' }}></div>
                                <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#f6b553', marginLeft: '-15px' }}></div>
                            </div>
                        </div>
                    </div>
                    <div className="middle-text">
                        <h2>Fresh delicious goof<br />every taste</h2>
                        <p>
                            Discover spices that turn everyday cooking into a celebration. From the fiery kick of chili powder to the aromatic blend of garam masala, our selection serves the finest of Indian cuisine right to your doorstep.
                        </p>
                        <a href="#">Find our recipe ideas</a>
                    </div>
                </div>

                {/* Bottom Row */}
                <div className="bottom-row">
                    <div className="card card-light-large">
                        <h4>Paictatione</h4>
                        <h2>deysehuanu</h2>
                        <div style={{ display: 'flex', gap: '40px', fontSize: '12px', opacity: 0.7, marginBottom: '50px' }}>
                            <p>Authentic<br />South Indian Spices</p>
                            <p>Enjoy Taste<br />Every meal</p>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className="btn-pill btn-light">Wait</button>
                            <button className="btn-pill btn-dark">Our items</button>
                        </div>
                    </div>

                    <div className="card card-image-large">
                        <img src="https://iili.io/KtddCIs.md.jpg" alt="Salad plate" />
                    </div>
                </div>

            </div>

            <SubscribeSection />
            <Footer />
        </div>
    );
};

export default Mainblog;
