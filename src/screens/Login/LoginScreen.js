import React,{useState} from 'react'
import { View, Text,TouchableOpacity,Image,ScrollView,KeyboardAvoidingView } from 'react-native'
import {} from './style';
import { Input,Divider,Button } from 'react-native-elements';
import {BoxShadow} from 'react-native-shadow';
import * as AuthAPI from '../../apis/authentication/authentication'
import {get_user_profile,get_user_config} from "../../apis/userprofile/Profile"
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {updateUserSettings} from "../../redux/actions/UserDataStorageActions/actions"



export default function login({navigation}) {

    const [email,setEmail] = useState('')
    const [pssword,setpssword] = useState('')
    const [psswordSecure,setPsswordSecure] = useState(true)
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
        style:{marginVertical:5,
            alignSelf:"center",marginTop:15}


    }

    function validateEmail(email) {
        const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(email);
      }

      function isObjectEmpty(object = {}){
        for(var key in object) {
          if (object.hasOwnProperty(key)) {
              return false;
          }
        }
        return true;
      }
      
    return (
        <View style={{flex:1,backgroundColor:'#000000'}}>
            <KeyboardAvoidingView style={{flex:1}} behavior="padding" enabled={true}>
            <ScrollView  showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false}>
             <View style={{marginTop:30}}>
                    <Image  source={require("../../assets/icons/company.png")} resizeMode='center' style={{alignSelf:"center"}}/>
                    <Divider style={{height:2,marginRight:30,marginLeft:30,textTransform: 'capitalize'}}/>
                    <Image  source={require("../../assets/icons/company2.png")} resizeMode='center' style={{alignSelf:"center",height:110}}/>
                    <View style={{width:"100%",flexDirection:"row",justifyContent:"center"}}>
                        <Text style={{color:"#8DC9AA",alignSelf:"center",fontSize:20}}>C</Text>
                        <Text style={{color:"white",fontSize:17,margin:1,alignSelf:"center"}}>ontinous</Text>
                    </View>
                    <View style={{width:"100%",flexDirection:"row",justifyContent:"center"}}>
                        <Text style={{color:"#8DC9AA",alignSelf:"center",fontSize:20}}>E</Text>
                        <Text style={{color:"white",fontSize:17,margin:1,alignSelf:"center"}}>nrichment</Text>
                    </View>
                    <View style={{width:"100%",flexDirection:"row",justifyContent:"center"}}>
                        <Text style={{color:"#8DC9AA",alignSelf:"center",fontSize:20}}>E</Text>
                        <Text style={{color:"white",fontSize:17,margin:1,alignSelf:"center"}}>nhancement</Text>
                    </View>
                    <View style={{width:"100%",flexDirection:"row",justifyContent:"center"}}>
                        <Text style={{color:"#8DC9AA",alignSelf:"center",fontSize:20}}>E</Text>
                        <Text style={{color:"white",fontSize:17,margin:1,alignSelf:"center"}}>mpowerment</Text>
                    </View>
                    <Divider style={{height:2,marginRight:100,marginLeft:100,marginTop:12}}/>
              </View>
            <View style={{flex:4}}>
                <View style={{flex:1,margin:20,alignContent:"center"}}>
                    <Input
                        placeholder="Email" 
                        inputStyle={{color:"black",height:42}}
                        onChangeText={(text)=>{
                            setEmail(text)
                        }}
                        containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                        inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                        errorMessage={validateEmail(email) === true || email.length === 0?'':"Invalid email address"}
                        errorStyle={{fontSize:16}}
                        
                        />
                   <Input
                    placeholder="Password" 
                    inputStyle={{color:"black",height:42}}
                    onChangeText={(text)=>{
                        setpssword(text)
                    }}
                    containerStyle={{marginRight:2,marginLeft:2,marginTop:15}}
                    inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                    rightIcon={
                        <TouchableOpacity onPress={()=>setPsswordSecure(!psswordSecure)}>
                            <Text style={{fontSize:16,color:"#5DB075",paddingRight:16,}}>Show</Text>
                        </TouchableOpacity>
                    }
                    errorMessage={pssword.length === 0? "":pssword.length < 6 ?"password must be at least 6 characters":""}
                    errorStyle={{fontSize:16}}
                    secureTextEntry={psswordSecure}
                    />

                    <TouchableOpacity onPress={()=>navigation.navigate("ForgotPasswordScreen")}
                        style={{alignSelf:"center",marginTop:-5,padding:3}}>
                        <Text style={{fontSize:12,textDecorationLine:'underline',color:"white"}}>Forgot password?</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={{alignSelf:"center",marginTop:-5,padding:10}} onPress={()=>navigation.navigate('RegistrationScreen')}>
                        <Text style={{fontSize:12,textDecorationLine:'underline',color:"white"}}>Need to Register? Click here</Text>
                    </TouchableOpacity>

                    <BoxShadow setting={shadowOpt}>
                        <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:0,height:2},
                                shadowOpacity:0.1,shadowRadius:2 ,elevation:2}} 
                                onPress={()=>{
                                                 if(validateEmail(email) === true && pssword.length >= 6){
                                                    AuthAPI.login({username:email,password:pssword}).then((response)=>{
                                                        if(response.login_succeeded === false){
                                                            setIsLoading(false);
                                                        }else if (response.login_succeeded === true){
                                                            setIsLoading(true);
                                                             return get_user_profile(response.session_token).then(()=>{
                                                                return get_user_config(response.session_token);
                                                             }).then(()=>{
                                                                update_auth_state(true,response.session_token);
                                                             }).catch().finally(()=>{
                                                                setIsLoading(false);
                                                             })
                                                             
                                                            
                                                              
                                                        }
                                                        
                                                    }).catch((err)=>{
                                                        setIsLoading(false)
                                                    })
                                                    
                                                 }
                                                     
                                            }}
                                title="Sign In"
                                titleStyle={{color:"black"}}
                                loading={isLoading}/>
                        
                    </BoxShadow>
                </View>
                <CompanySignatureComponent style={{marginTop:30}}/>
            </View>
            
            </ScrollView>
            </KeyboardAvoidingView>
        </View>
    )
}
