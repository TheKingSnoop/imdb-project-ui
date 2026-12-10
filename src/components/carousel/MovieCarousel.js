import React, { useState } from 'react';
import Carousel from 'react-multi-carousel';
import 'react-multi-carousel/lib/styles.css';
import { Typography, Box } from '@mui/material';
import MovieCard from '../cards/MovieCard';
import MovieDialog from '../dialog/MovieDialog';
import SnackBarComponent from '../snackBar/SnackBarComponent';

// "featured" shows large MovieCards (the top row on Home); otherwise small posters that open a MovieDialog.
// partialVisibilityGutter leaves a peek of the next poster so it's obvious the row scrolls.
const featuredResponsive = {
    desktop: { breakpoint: { max: 4000, min: 1024 }, items: 4, slidesToSlide: 4, partialVisibilityGutter: 30 },
    tablet: { breakpoint: { max: 1024, min: 400 }, items: 3, slidesToSlide: 3, partialVisibilityGutter: 30 },
    mobile: { breakpoint: { max: 400, min: 0 }, items: 1, slidesToSlide: 1 }
};

const posterResponsive = {
    wide: { breakpoint: { max: 4000, min: 1500 }, items: 9, slidesToSlide: 7, partialVisibilityGutter: 10 },
    desktop: { breakpoint: { max: 1500, min: 1024 }, items: 7, slidesToSlide: 7, partialVisibilityGutter: 10 },
    tablet: { breakpoint: { max: 1024, min: 400 }, items: 5, slidesToSlide: 5, partialVisibilityGutter: 10 },
    mobile: { breakpoint: { max: 400, min: 0 }, items: 2, slidesToSlide: 2, partialVisibilityGutter: 20 }
};

const MovieCarousel = ({ movies, title, featured = false, isDarkMode, currentUser, API_URL }) => {
    const [openSeenItSnackBar, setOpenSeenItSnackBar] = useState(false);
    const [openWatchListSnackBar, setOpenWatchListSnackBar] = useState(false);

    const Item = featured ? MovieCard : MovieDialog;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%', paddingX: { xs: '10px', md: '0px' } }}>
            <Typography sx={{ marginY: '10px', color: isDarkMode ? 'white' : 'black', fontFamily: 'Russo One', marginLeft: { xs: '20px', md: '70px' } }}>{title}</Typography>
            <Box sx={{ maxWidth: '100%', height: 'auto', paddingX: { md: '50px' } }}>
                <Carousel
                    responsive={featured ? featuredResponsive : posterResponsive}
                    partialVisible
                    removeArrowOnDeviceType={['mobile']}
                    itemClass="movie-carousel-item"
                >
                    {movies.map((movie, index) => (
                        <Item
                            key={index}
                            movie={movie}
                            API_URL={API_URL}
                            isDarkMode={isDarkMode}
                            currentUser={currentUser}
                            setOpenWatchListSnackBar={setOpenWatchListSnackBar}
                            setOpenSeenItSnackBar={setOpenSeenItSnackBar}
                        />
                    ))}
                </Carousel>
                <SnackBarComponent setOpen={setOpenWatchListSnackBar} open={openWatchListSnackBar} message={'Added to My Watchlist. Click here to view Watchlist.'} path={"/mywatchlist"} />
                <SnackBarComponent setOpen={setOpenSeenItSnackBar} open={openSeenItSnackBar} message={'Added to My Movies. Click here to review now.'} path={"/myMovies"} />
            </Box>
        </Box>
    );
};

export default MovieCarousel;
