import React, { useState, useEffect } from 'react'
import SearchBar from '../components/searchBar/SearchBar'
import { Container } from '@mui/material'
import HeroSection from '../components/heroSection/HeroSection'
import MovieCarousel from '../components/carousel/MovieCarousel'

const Home = ({ API_URL, movies, setMovies, currentUser, isDarkMode }) => {
  const [comedyMovies, setComedyMovies] = useState([]);
  const [horrorMovies, setHorrorMovies] = useState([]);
  const [sciFiMovies, setSciFiMovies] = useState([]);
  const [topRatedMovies, setTopRatedMovies] = useState([]);

  const [landingPageText, setLandingPageText] = useState("Top 20 trending movies")

  async function getTop20Movies() {
    const response = await fetch(`${API_URL}/tmdb`);
    const data = await response.json();
    setMovies(data.payload);
  };
  async function getTopRatedMovies() {
    const response = await fetch(`${API_URL}/tmdb/topRated`);
    const data = await response.json();
    setTopRatedMovies(data.payload);
  };
  const getTop20HorrorMovies = async (genreId) => {
    const response = await fetch(`${API_URL}/tmdb/genre/${genreId}`)
    const data = await response.json()
    setHorrorMovies(data.payload)
  };
  const getTop20ComedyMovies = async (genreId) => {
    const response = await fetch(`${API_URL}/tmdb/genre/${genreId}`)
    const data = await response.json()
    setComedyMovies(data.payload)
  };
  const getTop20SciFiMovies = async (genreId) => {
    const response = await fetch(`${API_URL}/tmdb/genre/${genreId}`)
    const data = await response.json()
    setSciFiMovies(data.payload)
  };
  useEffect(() => {
    getTop20Movies();
    //Horror
    getTop20HorrorMovies(27)
    //Comedy
    getTop20ComedyMovies(35);
    //SciFi
    getTop20SciFiMovies(878)
    //Top rated
    getTopRatedMovies();
  // Fetch once when the page loads. Not listing the fetch functions as dependencies is
  // deliberate: they're recreated every render, so adding them would refetch in a loop.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <>
      <HeroSection movies={movies} />
      <Container sx={{ py: 3, px: '0px', maxWidth:'1024px'}}>
        <SearchBar API_URL={API_URL} setMovies={setMovies} isDarkMode={isDarkMode} getTop20Movies={getTop20Movies} setLandingPageText={setLandingPageText} />
        <MovieCarousel featured movies={movies} isDarkMode={isDarkMode} currentUser={currentUser} title={landingPageText} API_URL={API_URL} />
        <MovieCarousel movies={horrorMovies} isDarkMode={isDarkMode} title={'Horror'} currentUser={currentUser} API_URL={API_URL} />
        <MovieCarousel movies={comedyMovies} isDarkMode={isDarkMode} title={'Comedy'} currentUser={currentUser} API_URL={API_URL} />
        <MovieCarousel movies={sciFiMovies} isDarkMode={isDarkMode} title={'Sci-Fi'} currentUser={currentUser} API_URL={API_URL} />
        <MovieCarousel movies={topRatedMovies} isDarkMode={isDarkMode} title={'Must Watch'} currentUser={currentUser} API_URL={API_URL} />
      </Container>
    </>
  )
}

export default Home