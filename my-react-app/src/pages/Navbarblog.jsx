import React from 'react'
import './Navbarblog.css'
import { Link } from 'react-router-dom';
import Typography from '@mui/material/Typography';

const Navbarblog = () => {
    return (
        <header className="blogpage-header">
            <img className="logo-btn" src={"https://iili.io/KZb4n1t.png"} alt="vibiSri-logo" />

            <div className="blog-links-wrapper">
                <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
                    <Typography className="blog-link" variant="button">Home</Typography>
                </Link>

                <Link to="/recipe" style={{ textDecoration: "none", color: "inherit" }}>
                    <Typography className="blog-link" variant="button">Recipe</Typography>
                </Link>

                <Link to="/blog-page" style={{ textDecoration: "none", color: "inherit" }}>
                    <Typography className="blog-link" variant="button">Blog</Typography>
                </Link>
            </div>

            <div className="blog-actions-wrapper">
                <button className="subcribe-btn">Subscribe</button>
            </div>
        </header>
    )
}

export default Navbarblog