import React, { useState, useEffect } from 'react'
import Cookies from 'universal-cookie'
import { jwtDecode } from "jwt-decode";
import MyMoviesMovieContainer from '../components/movieContainer/MyMoviesMovieContainer';
import SearchFilter from '../components/searchFilter/SearchFilter';
import { Typography, Container, Stack, Box } from '@mui/material';
import HeroSection from '../components/heroSection/HeroSection';
import { useNavigate } from 'react-router-dom';

const MyMovies = ({ API_URL, movies, setMovies, currentUser, isDarkMode }) => {
  const [filterUserInput, setFilterUserInput] = useState("");
  const [isFavourite, setIsFavourite] = useState("all");
  
  const cookies = new Cookies()
  const token = cookies.get('jwt')
        const user = { name: jwtDecode(token.token).username, id: jwtDecode(token.token).userId }
        const user_Id = user.id

  const navigate = useNavigate();

  const favouriteSelector = (filterValue) => {
    setIsFavourite(filterValue)
  };

  let filteredFavMovieList = movies.filter(movie => {
    if (isFavourite === "true") {
      return movie.userReviewId[0].isFavourite === true
    } else if (isFavourite === "false") {
      return movie.userReviewId[0].isFavourite === false
    } else {
      return movie;
    }
  })

  const getMyMovies = async () => {
    const token = cookies.get('jwt')
    const user = { name: jwtDecode(token.token).username, id: jwtDecode(token.token).userId }
    const user_Id = user.id
    const response = await fetch(`${API_URL}/movie/my-movies`, {
      method: "POST",
      headers: { "Authorization": "Bearer " + token.token, "Content-Type": "application/json" },
      body: JSON.stringify({ user_Id: user_Id })
    });
    const data = await response.json();

    if (data && data.error && data.error.message === "Unauthorized") {
      alert('Session expired, please login again.')
      navigate('/login')
      cookies.remove('jwt');
    } else {
      setMovies(data)
      setFilterUserInput("")
      setIsFavourite("all")
    }
  };

useEffect(() => {
    getMyMovies();
  // Fetch once when the page loads. Not listing the fetch functions as dependencies is
  // deliberate: they're recreated every render, so adding them would refetch in a loop.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  
  return (<>
    <HeroSection />
    <Box maxWidth='1240px' sx={{ py: 6, padding: '0px' }}>
      <Typography textAlign='center' variant='h4' marginY='15px' sx={{fontFamily:'Russo one', color:isDarkMode?'white': 'black' }}>My Movies</Typography>
      <SearchFilter API_URL={API_URL} filterUserInput={filterUserInput} setFilterUserInput={setFilterUserInput}
        getMyMovies={getMyMovies} setMovies={setMovies} isDarkMode={isDarkMode} setIsFavourite={setIsFavourite} isFavourite={isFavourite} favouriteSelector={favouriteSelector} user_Id={user_Id}/>
        <Box marginY='15px' sx={{display:'flex', justifyContent:'space-around'}}>
          <Stack onClick={()=> setIsFavourite("all")}  sx={{display:'flex', alignItems:'center', '&:hover': { cursor: 'pointer' }}}>
          <Typography color={isDarkMode && 'white'} sx={{fontFamily:'Russo One'}}>{movies.length}</Typography>
          <Typography color='dimgrey' variant='body2'>Movies</Typography>
          </Stack>
          <Stack onClick={()=> setIsFavourite("true")} sx={{display:'flex', alignItems:'center', '&:hover': { cursor: 'pointer' }}}>
          {movies[0] && movies[0].userReviewId && <Typography  color={isDarkMode && 'white'} sx={{fontFamily:'Russo One'}}>{movies.filter(movie => movie.userReviewId[0].isFavourite === true).length}</Typography>}
          <Typography color='dimGrey' variant='body2'>Favourited</Typography>
          </Stack>
        </Box>
      <Container sx={{ padding: '0px' }}>
        {movies.length ? <MyMoviesMovieContainer API_URL={API_URL} setMovies={setMovies} movies={filteredFavMovieList} currentUser={currentUser} getMyMovies={getMyMovies}/> : <Typography>You haven't added any movies. You can add movies in the home page or no movie title matched the filter request.</Typography>}
      </Container>
    </Box>
  </>)
}

export default MyMovies