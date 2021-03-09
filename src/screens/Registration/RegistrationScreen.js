import React,{useState} from 'react'
import { View, Text,TouchableOpacity, ScrollView } from 'react-native'
import { Input,CheckBox,Divider } from 'react-native-elements';
import {BoxShadow} from 'react-native-shadow';
import * as AuthAPI from '../../authentication/authentication'


export default function RegistrationScreen() {
    const [pssword,setpssword] = useState('');
    const [isPatient,setIsPatient] = useState(false)
    const [isProvider,setIsProvider] = useState(false)

    const shadowOpt = {
        width:304,
        height:47,
        color:"#000",
        border:3,
        radius:15,
        opacity:0.15,
        x:2,
        y:6,
        style:{marginVertical:5,alignSelf:"center",marginTop:15}


    }
    return (
        <View style={{flex:1,backgroundColor:'#000000'}}>
          <ScrollView>
              <View>
                    <Text style={{color:"#8DC9AA",fontSize:32,textAlign:"center",margin:20}}>{"aLive \n Health"}</Text>
                    <Divider style={{height:2,marginRight:30,marginLeft:30}}/>
                    <Text style={{color:"#8DC9AA",fontSize:13,textAlign:"center",marginTop:5}}>{"EMPOWERING YOU TO TAKE CHARGE \nOF YOUR HEALTH"}</Text>
              </View>
              <Text style={{fontSize:18,color:"white",padding:10}}>I am a:</Text>
            <View style={{flex:1,flexDirection:'row',justifyContent:"center",width:"100%",padding:5}}>
                <CheckBox
                title='Patient'
                checked={isPatient}
                containerStyle={{width:120}}
                textStyle={{fontSize:18}}
                onPress={()=>setIsPatient(!isPatient)}
                />
                <CheckBox
                title='Provider'
                checked={isProvider}
                containerStyle={{width:120}}
                textStyle={{fontSize:18}}
                onPress={()=>setIsProvider(!isProvider)}
                />
            </View>
            <Input
                placeholder={"First Name"} 
                labelStyle={{color:"#BDBDBD"}}
                inputStyle={{color:"#BDBDBD",padding:10,backgroundColor:"white"}}
                inputContainerStyle={{borderWidth:1,borderColor:"#BDBDBD",borderRadius:10}}
                />
                <Input
                placeholder={"Last Name"} 
                labelStyle={{color:"#BDBDBD"}}
                inputStyle={{color:"#BDBDBD",padding:10,backgroundColor:"white"}}
                inputContainerStyle={{borderWidth:1,borderColor:"#BDBDBD",borderRadius:10}}
               
                />
                <Input
                placeholder={'Set Password'} 
                labelStyle={{color:"#BDBDBD"}}
                inputStyle={{color:"#BDBDBD",padding:10,backgroundColor:"white"}}
                inputContainerStyle={{borderWidth:1,borderColor:"#BDBDBD",borderRadius:10}}
                rightIcon={<Text style={{fontSize:16,color:"#5DB075",paddingRight:16}}>Show</Text>}
                />
                <Input
                placeholder={'Repeat Password'} 
                labelStyle={{color:"#BDBDBD"}}
                inputStyle={{color:"#BDBDBD",padding:10,backgroundColor:"white"}}
                inputContainerStyle={{borderWidth:1,borderColor:"#BDBDBD",borderRadius:10}}
                rightIcon={<Text style={{fontSize:16,color:"#5DB075",paddingRight:16,}}>Show</Text>}
                />
                <Input
                placeholder={"Registration Code"} 
                labelStyle={{color:"#BDBDBD"}}
                inputStyle={{color:"#BDBDBD",padding:10,backgroundColor:"white"}}
                inputContainerStyle={{borderWidth:1,borderColor:"#BDBDBD",borderRadius:10}}
                
                />
                <BoxShadow setting={shadowOpt}>
                        <TouchableOpacity style={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                                    shadowColor:"#000",shadowOffset:{width:0,height:2},
                                        shadowOpacity:0.1,shadowRadius:2 ,elevation:2}} onPress={()=>AuthAPI.register({username:user,password:pssword})}>
                            <Text style={{fontSize:18,textAlign:"center",
                                        textAlignVertical:"center"}}>Register</Text>
                        </TouchableOpacity>
                    </BoxShadow>
          </ScrollView> 
        </View>
    )
}
