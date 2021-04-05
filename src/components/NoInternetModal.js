import React,{useState} from 'react'
import { View, Text,Modal,StyleSheet } from 'react-native'
import { update_internet_state } from '../redux/actions/AppState/actions';
import { connect } from 'react-redux';

 function NoInternetModal(props) {


       return( 
       <Modal visible={!props.visible} style={styles.modal} 
       animationInTiming={1200} animationType="fade" transparent={true}
       presentationStyle="overFullScreen" statusBarTranslucent={false}
       >
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>No internet connection</Text>
           
          </View>
        </Modal>
      )
}

const styles = StyleSheet.create({
    // ...
    modal: {
      // justifyContent: 'flex-end',
      // margin: 0,
      // backgroundColor:'rgba(52, 52, 52, 0.8)'
    },
    modalContainer: {
      backgroundColor: '#D90416',
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 10,
      alignItems: 'center',
      borderRadius:6

    },
    modalTitle: {
      fontSize: 22,
      fontWeight: '600',
      color:"white"
    },
    
   
  });
  const mapStateToProps = state =>({
    hasInternet: state.appStateObject.hasInternet
  })
export default connect(mapStateToProps,{update_internet_state})(NoInternetModal)