import { View, Text,StyleSheet,KeyboardAvoidingView } from 'react-native'
import React,{useState,useRef} from 'react'
import {Header, ListItem, Icon,Input} from 'react-native-elements'
import { scale } from 'react-native-size-matters'
import { TouchableOpacity } from 'react-native-gesture-handler'

export default function ProviderSendSmsScreen(props) {
const [smsList,setSmsList] = useState([
    {
      text: `Reprehenderit incididunt nulla ipsum irure eu velit consequat consequat ullamco cupidatat deserunt fugiat irure.`,
    },
    {
      text: 'Velit eiusmod eiusmod ad culpa eu voluptate ipsum voluptate Lorem fugiat officia eiusmod sit. Ullamco sit eiusmod commodo qui cupidatat laborum pariatur officia commodo incididunt. Veniam sunt cillum ut exercitation voluptate elit ex laborum anim nostrud. Adipisicing id veniam laboris quis voluptate dolor eiusmod reprehenderit nisi culpa consectetur officia aliqua culpa. Lorem fugiat non in adipisicing labore voluptate do sunt aliqua. Aliqua labore eiusmod cupidatat consectetur.',
    },
  ])
  const [sms,setSms] = useState('')

  const inputRef = useRef()
  return (
    <View style={styles.parent}>
        <HeaderMenu props={props}/>
        <View style={{flex:1,paddingTop:'2%'}}>
                <SmsSection list={smsList}/>
                <View style={{paddingTop:'5%',paddingBottom:'5%'}}>
                <Input
                ref={inputRef}
                onChangeText={(text)=>setSms(text)}
                placeholder='Sms...'
                rightIcon={
                 <TouchableOpacity onPress={()=>{
                    if(sms.length > 0){
                        const smsListCopy = [...smsList]
                    smsListCopy.push({text:sms})
                    setSmsList(smsListCopy)
                    if(inputRef.current)inputRef.current.clear()
                    }
                 }}>
                       <Icon
                      name='send'
                      size={24}
                      color="black"
                    />
                 </TouchableOpacity>
                 }
                inputContainerStyle={{borderWidth:2,borderColor:'rgba(1,1,1,0.3)',backgroundColor:'#D9D9D9'}}
                />
          </View>           
        </View>
    </View>
  )
}

 function HeaderMenu({props}){
   return(
    <View >
        <Header
            leftComponent={{ icon: 'arrow-back', color: 'rgba(1,1,1,0.8)',onPress:()=>props.navigation.goBack()}}
            centerComponent={{ text: 'Send Sms', style: { color: 'rgba(1,1,1,0.8)',fontWeight:'bold',fontSize:scale(18) } }}
            containerStyle={{backgroundColor:'white'}}
            />
          
    </View>
   )
 }
function SmsSection({list}){
    
      
      return(
        <View style={{flex:1}}>
        {
          list.map((item, i) => (
            <ListItem key={i} bottomDivider >
              <ListItem.Content>
                <Text>{item.text}</Text>
              </ListItem.Content>
            </ListItem>
          ))
        }
      </View>
      ) 
}

const styles = StyleSheet.create({
    parent:{
        flex:1,
        backgroundColor:'black'
    }
})
