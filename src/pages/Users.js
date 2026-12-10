import React, { useEffect, useState } from 'react'
import { Box, Typography, Container, Grid } from '@mui/material'
import HeroSection from '../components/heroSection/HeroSection';
import UserCard from '../components/cards/UserCard.js';

const Users = ({API_URL, isDarkMode}) => {
    const [users, setUsers] = useState([]);
    useEffect(() => {
        async function getAllUsers() {
            const response = await fetch(`${API_URL}/auth/all`)
            const data = await response.json()
            setUsers(data)
        };
        getAllUsers();
    },[API_URL])

    return (
        <Box>
            <HeroSection />
            <Container sx={{padding: '10px 30px 30px 30px'}}>
            <Typography gutterBottom sx={{textAlign: 'center', fontFamily: 'Russo One', color: isDarkMode? "white" : ""}} variant='h4'>All Users</Typography>
            <Grid container spacing={1}>
                {users.map((user, index) => {
                    return <Grid key={index} item md={4} sm={6} xs={12}><UserCard user={user} isDarkMode={isDarkMode}/></Grid>
                })}
            </Grid>
            </Container>
        </Box>
    )
}

export default Users