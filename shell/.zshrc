if (( _pip_set )); then
  export ZDOTDIR=$_pip_old
else
  unset ZDOTDIR
fi
unset _pip_init _pip_old _pip_set
[[ -r ${ZDOTDIR-$HOME}/.zshrc ]] && source "${ZDOTDIR-$HOME}/.zshrc"
autoload -Uz add-zsh-hook
_pip_preexec() { printf '\033]777;start\007' }
_pip_precmd() {
  local rc=$?
  local here=${PWD//[[:cntrl:]]/}
  [[ $here == "$HOME" ]] && here='~'
  printf '\033]777;done;%d;%s\007' "$rc" "${here:t}"
  return $rc
}
add-zsh-hook preexec _pip_preexec
add-zsh-hook precmd _pip_precmd
pipsh() {
  case "$1" in
    dance|idle|nap|yay|oops) printf '\033]777;pose;%s\007' "$1" ;;
    *) print -r -- 'pipsh dance | idle | nap | yay | oops' ;;
  esac
}
