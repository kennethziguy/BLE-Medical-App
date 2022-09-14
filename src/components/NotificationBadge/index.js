import { View, Text } from 'react-native'
import React from 'react'
import {Badge,Avatar} from 'react-native-elements'

export default function NotificationBadge(){
    return(
        <View style={{paddingTop:'2%',}}>
            <Avatar
                rounded
                source={require('../../assets/icons/notificationBadge.png')}
                size={30}
            />

            <Badge
                status="error"
                containerStyle={{ position: 'absolute', top: -4, right: -4 }}
                value={2}
            />
     </View>

    )
}
