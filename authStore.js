const Auth = (() => {
  let accessToken = null;

  return {
    setToken: (token) => {
      accessToken = token;
    },
    getToken: () => accessToken,
    clearToken: () => {
      accessToken = null;
    },
  };
})();

export default Auth;    