import { View, Text,StyleSheet,FlatList } from 'react-native'
import React from 'react'
import {Header, ListItem, Icon,Input,Avatar} from 'react-native-elements'
import { scale } from 'react-native-size-matters'
import { TouchableOpacity } from 'react-native-gesture-handler'

export default function UnreadNotificationsScreen(props) {
    const list = [
        {
            notification: 'Patient Kenneth Kingsley has just had a critical Afib attack.Check it out ASAP',
        },
        {
            notification: 'Chris Jackson is now requesting you to be their provider.',
        },
      ] 

     const  keyExtractor = (item, index) => index.toString()
      const renderItem = ({ item }) => (
        <ListItem bottomDivider containerStyle={{backgroundColor:'black'}}>
          <Avatar title={item.notification[0]} source={require('../../assets/icons/company2.png')}/>
          <ListItem.Content>
            <ListItem.Title style={{color:'white'}}>{item.notification}</ListItem.Title>
          </ListItem.Content>
          <View style={{flexDirection:'column'}}>
          <TouchableOpacity><Icon name='more-horiz' color='white'/></TouchableOpacity>
            <Text style={{color:'white'}}>2w</Text>
          </View>
           
          </ListItem>
      )
      
  return (
    <View style={styles.parent}>
      <HeaderMenu props={props}/>
      <FlatList
        keyExtractor={keyExtractor}
        data={list}
        renderItem={renderItem}
    />
    </View>
  )
}
function HeaderMenu({props}){
    return(
     <View >
         <Header
             leftComponent={{ icon: 'arrow-back', color: 'white',onPress:()=>props.navigation.goBack()}}
             centerComponent={{ text: 'Notifications', style: { color: 'white',fontWeight:'bold',fontSize:scale(18) } }}
             containerStyle={{backgroundColor:'black'}}
             />
           
     </View>)
     }
const styles = StyleSheet.create({
    parent:{
        flex:1,
        backgroundColor:'black'
    }
})