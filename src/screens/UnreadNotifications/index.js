import { View, Text, StyleSheet, FlatList,Pressable } from 'react-native'
import React from 'react'
import { Header, ListItem, Icon, Input, Avatar } from 'react-native-elements'
import { scale } from 'react-native-size-matters'
import { TouchableOpacity } from 'react-native-gesture-handler'
import { Menu } from 'native-base';

export default function UnreadNotificationsScreen(props) {
  const list = [
    {
      notification: 'Patient Kenneth Kingsley has just had a critical Afib attack.Check it out ASAP',
    },
    {
      notification: 'Chris Jackson is now requesting you to be their provider.',
    },
  ]

  const keyExtractor = (item, index) => index.toString()
  const renderItem = ({ item }) => (
    <ListItem bottomDivider containerStyle={{ backgroundColor: 'black' }}>
      <Avatar title={item.notification[0]} source={require('../../assets/icons/company2.png')} />
      <ListItem.Content>
        <ListItem.Title style={{ color: 'white' }}>{item.notification}</ListItem.Title>
      </ListItem.Content>
      <RenderItemMenu/>
    </ListItem>
  )


  return (
    <View style={styles.parent}>
      <HeaderMenu props={props} />
      <FlatList
        keyExtractor={keyExtractor}
        data={list}
        renderItem={renderItem}
      />
    </View>
  )
}
function HeaderMenu({ props }) {
  return (
    <View >
      <Header
        leftComponent={{ icon: 'arrow-back', color: 'white', onPress: () => props.navigation.goBack() }}
        centerComponent={{ text: 'Notifications', style: { color: 'white', fontWeight: 'bold', fontSize: scale(18) } }}
        containerStyle={{ backgroundColor: 'black' }}
      />

    </View>)
}
function RenderItemMenu() {
  return (
    <Menu w="190" trigger={triggerProps => {
      return <Pressable accessibilityLabel="More options menu" {...triggerProps}>
        <View style={{ flexDirection: 'column' }}>
          <Icon name='more-horiz' color='white' />
          <Text style={{ color: 'white' }}>2w</Text>
        </View>
      </Pressable>
    }}>
      <Menu.Item>Delete</Menu.Item>
      <Menu.Item>Turn Off Notifications</Menu.Item>
    </Menu>
  )
}
const styles = StyleSheet.create({
  parent: {
    flex: 1,
    backgroundColor: 'black'
  }
})