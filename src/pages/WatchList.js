import React, { useEffect } from 'react'
import Cookies from 'universal-cookie'
import { jwtDecode } from "jwt-decode";
import HeroSection from '../components/heroSection/HeroSection';
import { Typography } from '@mui/material';
import WatchListContainer from '../components/movieContainer/WatchListContainer';
import { Box, Container } from '@mui/system';

const WatchList = ({ API_URL, movies, setMovies, currentUser, isDarkMode }) => {
    const cookies = new Cookies()
    const token = cookies.get('jwt')
    const user = { name: jwtDecode(token.token).username, id: jwtDecode(token.token).userId }
    const user_Id = user.id

    const getWatchList = async () => {
        const response = await fetch(`${API_URL}/watchlist/getWatchList/${user_Id}`)
        const data = await response.json()
        setMovies(data)
    }
    useEffect(() => {
        getWatchList()
      // Fetch once when the page loads. Not listing the fetch functions as dependencies is
      // deliberate: they're recreated every render, so adding them would refetch in a loop.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <>
            <HeroSection />
            <Box maxWidth='1240px' sx={{ py: 6, padding: '0px' }}>
                <Typography textAlign='center' variant='h4' marginY='15px' sx={{ fontFamily: 'Russo one', color: isDarkMode ? 'white' : 'black' }}>My Watchlist</Typography>
                <Container sx={{ padding: '0px' }}>
                    <WatchListContainer API_URL={API_URL} movies={movies} currentUser={currentUser} isDarkMode={isDarkMode} getWatchList={getWatchList} />
                </Container>
            </Box>
        </>)
}

export default WatchList