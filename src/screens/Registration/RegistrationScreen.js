import React,{useState} from 'react'
import { View, Text,TouchableOpacity, 
    ScrollView,KeyboardAvoidingView ,
    Image
} from 'react-native'
import { Input,CheckBox,Divider,Icon,Button } from 'react-native-elements';
import {BoxShadow} from 'react-native-shadow';
import * as AuthAPI from '../../apis/authentication/authentication'
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {USER_IS_PATIENT,USER_IS_PROVIDER} from '../../redux/actions/UserDataStorageActions/type'



export default function RegistrationScreen(props) {
    const [firstname,setFirstName] = useState('');
    const [lastname,setLastName] = useState('');
    const [email,setEmail] = useState('')
    const [pssword,setpssword] = useState('');
    const [psswordSecure,setPsswordSecure] = useState(true)
    const [repeatPsswordSecure,setRepeatPsswordSecure] = useState(true)
    const [repeat_password,setRepeat_password] = useState('')
    const [registrationCode,setRegistrationCode] = useState('');
    const [isPatient,setIsPatient] = useState(false)
    const [isProvider,setIsProvider] = useState(false)
    const [isLoading,setIsLoading] = useState(false)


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
  
    function validateEmail(email) {
        const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(email);
      }
      function getUserType(){
          if(isPatient === true)
            return USER_IS_PATIENT;
          else if(isProvider === true)
            return USER_IS_PROVIDER;
      }

    return (
        <View style={{flex:1,backgroundColor:'#000000'}}>
            <KeyboardAvoidingView style={{flex:1}} enabled={true} behavior='padding'>
            <ScrollView >
              <View>
                    <Image  source={require("../../assets/icons/company.png")} resizeMode='center' style={{alignSelf:"center"}}/>
                    <Divider style={{height:2,marginRight:30,marginLeft:30}}/>
                    <Text style={{color:"white",fontSize:21,textAlign:"center",marginTop:5}}>{"Registration"}</Text>
              </View>
              <Text style={{fontSize:18,color:"white",padding:10}}>I am a:</Text>
            <View style={{flex:1,flexDirection:'row',justifyContent:"center",width:"100%",padding:5}}>
                <CheckBox
                title='Patient'
                checked={isPatient}
                containerStyle={{width:120,backgroundColor:"#000000",borderColor:'#000000'}}
                textStyle={{fontSize:18,color:isPatient===true?"#8DC9AA":"white"}}
                onPress={()=>{
                    if(isProvider === false)
                        setIsPatient(!isPatient)
                }}
                uncheckedIcon={<Icon type='MaterialIcons' name='radio-button-unchecked' color="#C4C4C4"/>}
                checkedIcon={<Icon type='MaterialIcons' name='check-circle-outline' color="#8DC9AA"/>}
                />
                <CheckBox
                title='Provider'
                checked={isProvider}
                containerStyle={{width:120,backgroundColor:"#000000",borderColor:'#000000'}}
                textStyle={{fontSize:18,color:"white"}}
                onPress={()=>{
                    if(isPatient === false)
                        setIsProvider(!isProvider)
                }}
                checkedColor="#8DC9AA"
                textStyle={{fontSize:18,color:isProvider===true?"#8DC9AA":"white"}}
                uncheckedIcon={<Icon type='MaterialIcons' name='radio-button-unchecked' color="#C4C4C4"/>}
                checkedIcon={<Icon type='MaterialIcons' name='check-circle-outline' color="#8DC9AA"/>}
                />
            </View>
            <Input
                placeholder={"First Name"} 
                inputStyle={{color:"black",height:42}}
                containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                onChangeText={(text)=>{
                    setFirstName(text)
                }}

                />
                <Input
                placeholder={"Last Name"} 
                inputStyle={{color:"black",height:42}}
                containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                onChangeText={(text)=>{
                    setLastName(text)
                }}
                />
                 <Input
                placeholder={"Email"} 
                inputStyle={{color:"black",height:42}}
                containerStyle={{marginRight:2,marginLeft:2,marginBottom:-5}}
                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                onChangeText={(text)=>{
                    setEmail(text)
                }}
                errorMessage={email.length === 0?"":validateEmail(email) === false?"Invalid email address":""}
                errorStyle={{fontSize:16}}
                />
                <Input
                placeholder={'Set Password'} 
                inputStyle={{color:"black",height:42}}
                onChangeText={(text)=>{
                    setpssword(text)
                }}
                containerStyle={{marginRight:2,marginLeft:2,marginBottom:-5}}
                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                rightIcon={
                    <TouchableOpacity onPress={()=>setPsswordSecure(!psswordSecure)}>
                        <Text style={{fontSize:16,color:"#5DB075",paddingRight:16,}}>Show</Text>
                    </TouchableOpacity>
                }
                errorMessage={pssword.length === 0? "":pssword.length < 6 ?"password must be at least 6 characters":pssword === repeat_password?'':"password must match"}
                errorStyle={{fontSize:16}}
                secureTextEntry={psswordSecure}
                />
                <Input
                placeholder={'Repeat Password'}
                errorMessage={repeat_password.length === 0?"":repeat_password.length<6?"password must be at least 6 characters":pssword === repeat_password?'':"password must match"}
                errorStyle={{fontSize:16}}
                inputStyle={{color:"black",height:42}}
                containerStyle={{marginRight:2,marginLeft:2,marginBottom:-5}}
                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                rightIcon={
                    <TouchableOpacity onPress={()=>setRepeatPsswordSecure(!repeatPsswordSecure)}>
                        <Text style={{fontSize:16,color:"#5DB075",paddingRight:16,}}>Show</Text>
                    </TouchableOpacity>
                }
                onChangeText={(text)=>{
                    setRepeat_password(text)
                }}
                secureTextEntry={repeatPsswordSecure}
                
                />
                <Input
                placeholder={"Registration Code"} 
                inputStyle={{color:"black",height:42}}
                containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                onChangeText={(text)=>setRegistrationCode(text)}
                />
                <BoxShadow setting={shadowOpt}>
                        <TouchableOpacity style={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                                    shadowColor:"#000",shadowOffset:{width:0,height:2},
                                        shadowOpacity:0.1,shadowRadius:2 ,elevation:2}} onPress={()=>{
                                            //implement it with the registration code 
                                            if(firstname.length > 0 && lastname.length > 0 
                                                && validateEmail(email) === true && pssword === repeat_password 
                                                && pssword.length >= 6 && repeat_password.length >= 6
                                                && registrationCode.length > 0 && typeof getUserType() === "string")
                                                {
                                                    
                                                    console.log("registering")  
                                                    AuthAPI.register({username:email,
                                                                      password:pssword,
                                                                      invite_token:registrationCode,
                                                                       user_type:getUserType(),
                                                                       user_profile:{
                                                                         first_name:firstname,
                                                                         last_name:lastname
                                                                      }
                                                            })                                                    
                                                }
                                        }}>
                            <Text style={{fontSize:18,textAlign:"center",
                                        textAlignVertical:"center"}}>Register</Text>
                        </TouchableOpacity>

                        
                    </BoxShadow>
              <CompanySignatureComponent/>
          </ScrollView> 
            </KeyboardAvoidingView>
        </View>
    )
}
