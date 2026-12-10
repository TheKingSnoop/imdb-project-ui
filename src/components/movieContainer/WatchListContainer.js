import React from 'react'
import {Grid, Container} from '@mui/material';
import MyWatchListCard from '../cards/MyWatchListCard';
const WatchListContainer = ({API_URL, currentUser, isDarkMode, movies, readOnly, getWatchList}) => {
  return (
    <Container sx={{width:'100%', display:'flex', justifyContent:'center', padding: {xs:'0px 20px 20px 20px', sm:'0px 0px 30px 0px'}}} >
            <Grid container spacing={2} sx={{  minWidth: "200px", display:'flex'}}>
                {movies.map((movie, index) => {
                    return <Grid key={index} item >
                        <MyWatchListCard
                        API_URL={API_URL}
                        movies={movies}
                        index={index}
                        currentUser={currentUser}
                        movie={movie}
                        isDarkMode={isDarkMode}
                        readOnly={readOnly}
                        getWatchList={getWatchList}
                        />
                    </Grid>
                })}
            </Grid>
            </Container>
  )
}

export default WatchListContainer