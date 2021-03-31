import React from 'react'
import { View, Text } from 'react-native'

export default function CompanySignatureComponent(props) {
    return (
        <Text style={[{alignSelf:"flex-start",color:"white",margin:'5%',marginTop:40,fontSize:9},props.style]}>Copyright (c) NumberOne AI, Inc.</Text>
    )
}
