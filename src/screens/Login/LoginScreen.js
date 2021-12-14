import React,{useState,useEffect} from 'react'
import { View, Text,TouchableOpacity,Image,ScrollView,KeyboardAvoidingView } from 'react-native'
import {connect} from 'react-redux'
import { Input,Divider,Button } from 'react-native-elements';
import {BoxShadow} from 'react-native-shadow';
import * as AuthAPI from '../../apis/authentication/authentication'
import {get_user_profile,get_user_config, get_profile_img, get_user_notifications} from "../../apis/userprofile/Profile"
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {updateUserSettings} from "../../redux/actions/UserDataStorageActions/actions"
import CentreAI from '../../components/CentreAI'
import NoInternetModal from '../../components/NoInternetModal';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import { scale } from 'react-native-size-matters';
import RNBackgroundFetch from "react-native-background-fetch";
import {validateEmail} from '../../model/Utils/validators'
import { SafeAreaView } from 'react-native';
import { FirebasePushNotificationSingleton } from '../../model/Notifications/FirebasePushNotifications';
import reactotron from 'reactotron-react-native';


function Login(props) {

    const [email,setEmail] = useState('')
    const [pssword,setpssword] = useState('')
    const [psswordSecure,setPsswordSecure] = useState(true)
    const [isLoading,setIsLoading] = useState(false);
    const [registrationError,setRegistionError] = useState(false)
    const [emailFocus,setEmailFocus] = useState(true);
    const [passwordFocus,setPasswordFocus] = useState(false)

    let secondInputRef = null;
    
    
    

    const shadowOpt = {
        width:scale(304),
        height:scale(47),
        color:"#000",
        border:scale(3),
        radius:scale(15),
        opacity:0.15,
        x:2,
        y:6,
        style:{marginVertical:scale(5),alignSelf:"center",marginTop:scale(15)}

    }

    
      
      async function initBackgroundFetch(session_token) {
        // BackgroundFetch event handler.
        const onEvent = async (taskId) => {
          console.log('[BackgroundFetch] task: ', taskId);          
           get_user_notifications(session_token).then().catch().finally(()=>{
            return RNBackgroundFetch.finish(taskId);
           })
          
        }
    
        // Timeout callback is executed when your Task has exceeded its allowed running-time.
        // You must stop what you're doing immediately BackgorundFetch.finish(taskId)
        const onTimeout = async (taskId) => {
          console.warn('[BackgroundFetch] TIMEOUT task: ', taskId);
          RNBackgroundFetch.finish(taskId);
        }
    
        // Initialize BackgroundFetch only once when component mounts.
        let status = await RNBackgroundFetch.configure({minimumFetchInterval: 15,
             stopOnTerminate:false,
            enableHeadless:true,
            requiredNetworkType:RNBackgroundFetch.NETWORK_TYPE_ANY
        }, onEvent, onTimeout);
    
        console.log('[BackgroundFetch] configure status: ', status);
        return status;
      }
      function loginUser(){
        if(validateEmail(email) === true && pssword.length >= 6){
            AuthAPI.login({username:email.toLowerCase().trim(),password:pssword.trim()}).then((response)=>{
               
                if(response.login_succeeded === false){
                    
                   
                        setTimeout(()=>{
                                setRegistionError(false); 
                                setIsLoading(false); 
                            },1000)
                    setIsLoading(true);
                    setRegistionError(true)
                }else if (response.login_succeeded === true){
                    setIsLoading(true);
                     return get_user_profile(response.session_token).then(()=>{
                        return get_user_config(response.session_token);
                     }).then(()=>{
                        return get_profile_img(response.session_token)
                     }).then(()=>{
                        return initBackgroundFetch(response.session_token)
                     }).then(()=>{
                       
                         return RNBackgroundFetch.scheduleTask({
                             taskId:"com.transistorsoft.notificationfetch",
                             periodic:true,

                         })
                        // return
                     }).then(()=>{ 
                        return  FirebasePushNotificationSingleton.signinExpireToken(response.session_token)
                     }).catch((err)=>{
                         reactotron.error('2222222222222222222222______ Login error',err)
                     }).finally(()=>{
                        update_auth_state(true,response.session_token);

                        setIsLoading(false);
                        return FirebasePushNotificationSingleton.requestUserPermission()

                     })
                     
                    
                      
                }
                
            }).catch((err)=>{
                console.log("sign in err",err)
                setIsLoading(false)
            })
            
         }
      }
    return (
        <View style={{flex:1,backgroundColor:'#000000'}}>
            <SafeAreaView style={{flex:1}}>
            <ScrollView  showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false}>
            <KeyboardAvoidingView style={{flex:1}} behavior="position" enabled={true} contentContainerStyle={{marginBottom:scale(10)}}>
            <CentreAI style={{height:scale(63)}}/>
             <View style={{marginTop:scale(10)}}>
                    
                    <Image  source={require("../../assets/icons/company2.png")} resizeMode='contain' style={{alignSelf:"center",height:scale(90)}}/>
                    <View style={{width:"100%",flexDirection:"row",justifyContent:"center"}}>
                        <Text style={{color:"#8DC9AA",alignSelf:"center",fontSize:scale(20)}}>C</Text>
                        <Text style={{color:"white",fontSize:scale(17),margin:scale(1),alignSelf:"center"}}>ontinous</Text>
                    </View>
                    <View style={{width:"100%",flexDirection:"row",justifyContent:"center"}}>
                        <Text style={{color:"#8DC9AA",alignSelf:"center",fontSize:scale(20)}}>E</Text>
                        <Text style={{color:"white",fontSize:scale(17),margin:scale(1),alignSelf:"center"}}>nrichment</Text>
                    </View>
                    <View style={{width:"100%",flexDirection:"row",justifyContent:"center"}}>
                        <Text style={{color:"#8DC9AA",alignSelf:"center",fontSize:scale(20)}}>E</Text>
                        <Text style={{color:"white",fontSize:scale(17),margin:scale(1),alignSelf:"center"}}>nhancement</Text>
                    </View>
                    <View style={{width:"100%",flexDirection:"row",justifyContent:"center"}}>
                        <Text style={{color:"#8DC9AA",alignSelf:"center",fontSize:scale(20)}}>E</Text>
                        <Text style={{color:"white",fontSize:scale(17),margin:scale(1),alignSelf:"center"}}>mpowerment</Text>
                    </View>
                    <Divider style={{height:scale(2),marginRight:scale(100),marginLeft:scale(100),marginTop:scale(12)}}/>
              </View>
            <View style={{flex:4}}>
                <View style={{flex:1,margin:scale(20),alignContent:"center"}}>
                    <Input
                        placeholder="Email" 
                        inputStyle={{color:"black",height:scale(22)}}
                        onChangeText={(text)=>{
                            setEmail(text)
                        }}
                        containerStyle={{alignSelf:'center',height:scale(32),marginBottom:scale(30)}}
                        inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                        errorMessage={validateEmail(email) === true || email.length === 0?'':"Invalid email address"}
                        errorStyle={{fontSize:scale(12)}}
                        rightIcon={
                        <TouchableOpacity >
                            <Text style={{fontSize:scale(16),color:"#5DB075",paddingRight:scale(16)}}></Text>
                        </TouchableOpacity>
                    }
                    autoFocus={emailFocus}
                    autoCapitalize="words"
                    autoCorrect={false}
                    keyboardType="email-address"
                    returnKeyType="next" 
                    blurOnSubmit={false}
                    onSubmitEditing={()=>{
                        secondInputRef.focus()
                        setEmailFocus(false)
                    }}
                        />
                   <Input
                    placeholder="Password" 
                    inputStyle={{color:"black",height:scale(22)}}
                    onChangeText={(text)=>{
                        setpssword(text)
                    }}
                    containerStyle={{marginRight:scale(2),marginLeft:scale(2),marginTop:scale(13)}}
                    inputContainerStyle={{paddingLeft:scale(10),borderWidth:scale(1),borderColor:"#BDBDBD",borderRadius:scale(10),backgroundColor:"white"}}
                    rightIcon={
                        <TouchableOpacity onPress={()=>setPsswordSecure(!psswordSecure)}>
                            <Text style={{fontSize:scale(16),color:"#5DB075",paddingRight:scale(16),}}>Show</Text>
                        </TouchableOpacity>
                    }
                    errorMessage={pssword.length === 0? "":pssword.length < 6 ?"password must be at least 6 characters":""}
                    errorStyle={{fontSize:scale(12)}}
                    secureTextEntry={psswordSecure}
                    blurOnSubmit={true}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoFocus={passwordFocus}
                    returnKeyType="done" 
                    ref={(input)=>secondInputRef = input}
                    onSubmitEditing={()=>{
                        loginUser()
                    }}
                    />

                   
                    
                </View>
               
            </View>
            
            
            </KeyboardAvoidingView>
            <BoxShadow setting={shadowOpt}>
                        <Button 
                        TouchableComponent={TouchableOpacity}
                        containerStyle={{marginTop:scale(-30)}}
                        buttonStyle={{backgroundColor:registrationError === false?"#8DC9AA":"#EA2F11",width:scale(255), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                                shadowOpacity:0.1,shadowRadius:scale(2),elevation:scale(2),alignSelf:"center"}} 
                                
                                titleStyle={{color:registrationError === false?"black":"white"}}
                        loading={isLoading}
                                onPress={()=>{
                                                 loginUser()        
                                            }}
                                title="Sign In"
                                titleStyle={{color:"black",textAlign:"center"}}
                                loading={isLoading}/>
                        
                    </BoxShadow>
            <TouchableOpacity onPress={()=>props.navigation.navigate("ForgotPasswordScreen")}
                        style={{alignSelf:"center",marginTop:scale(-5),padding:scale(3)}}>
                        <Text style={{fontSize:scale(12),textDecorationLine:'underline',color:"white"}}>Forgot password?</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={{alignSelf:"center",marginTop:scale(-5),padding:scale(10)}} onPress={()=>props.navigation.navigate('RegistrationScreen')}>
                        <Text style={{fontSize:scale(12),textDecorationLine:'underline',color:"white"}}>Need to Register? Click here</Text>
                    </TouchableOpacity>
          </ScrollView>
           <NoInternetModal visible={props.hasInternet}/>   
            </SafeAreaView>      
        </View>
    )
}
const mapStateToProps = state =>({
    hasInternet: state.appStateObject.hasInternet
  })
export default connect(mapStateToProps,{update_internet_state})(Login)